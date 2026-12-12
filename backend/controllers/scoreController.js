const BestScore = require('../models/BestScore');
const User = require('../models/User');

const gameTitles = {
  stroop: 'Stroop Challenge',
  'memory-match': 'Memory Match',
  'word-hunt': 'Word Hunt',
  'quick-math': 'Quick Math',
  'ball-tracker': 'Ball Tracker',
};

const syncScores = async (req, res, next) => {
  try {
    const scores = req.body.scores;
    if (!Array.isArray(scores) || scores.length > 100) {
      return res.status(400).json({ success: false, message: 'Send up to 100 scores at a time' });
    }

    // Each result ID is remembered so retrying a batch does not add the same play again.
    for (const score of scores) {
      const valid = score &&
        typeof score.sessionId === 'string' && score.sessionId.length <= 100 &&
        Object.prototype.hasOwnProperty.call(gameTitles, score.gameKey) &&
        Number.isFinite(score.score) && score.score >= 0 &&
        Number.isFinite(score.accuracy) && score.accuracy >= 0 && score.accuracy <= 100 &&
        Number.isFinite(score.duration) && score.duration >= 0 &&
        typeof score.playedAt === 'string' && !Number.isNaN(Date.parse(score.playedAt));

      if (!valid) {
        return res.status(400).json({ success: false, message: 'A score entry has invalid values' });
      }

      const playedScore = {
        sessionId: score.sessionId,
        score: score.score,
        accuracy: score.accuracy,
        duration: score.duration,
        playedAt: new Date(score.playedAt),
      };
      let bestScore = await BestScore.findOne({ userId: req.user.id, gameKey: score.gameKey });
      let isNewRecord = false;
      if (!bestScore) {
        try {
          bestScore = await BestScore.create({
            userId: req.user.id,
            gameKey: score.gameKey,
            bestScore: score.score,
            accuracy: score.accuracy,
            duration: score.duration,
            recentScores: [playedScore],
            processedSessionIds: [score.sessionId],
          });
          isNewRecord = true;
        } catch (error) {
          // If another request created this guest/game row first, update that row below.
          if (error.code !== 11000) throw error;
          bestScore = await BestScore.findOne({ userId: req.user.id, gameKey: score.gameKey });
        }
      }

      if (!isNewRecord) {
        const processedIds = bestScore.processedSessionIds || [];
        if (processedIds.includes(score.sessionId)) continue;

        const recentScores = bestScore.recentScores || [];
        // Preserve the earlier single best score when upgrading an older record.
        if (recentScores.length === 0 && Number.isFinite(bestScore.bestScore)) {
          recentScores.push({
            sessionId: 'legacy-best-score',
            score: bestScore.bestScore,
            accuracy: bestScore.accuracy,
            duration: bestScore.duration,
            playedAt: bestScore.updatedAt || new Date(0),
          });
        }
        recentScores.push(playedScore);
        recentScores.sort((first, second) => new Date(second.playedAt) - new Date(first.playedAt));
        bestScore.recentScores = recentScores.slice(0, 5);
        bestScore.processedSessionIds = [...processedIds, score.sessionId].slice(-1000);
      }

      // Keep the details from the attempt that actually earned the best score.
      if (!isNewRecord && score.score > bestScore.bestScore) {
        bestScore.bestScore = score.score;
        bestScore.accuracy = score.accuracy;
        bestScore.duration = score.duration;
        bestScore.updatedAt = new Date();
      }
      if (!isNewRecord) await bestScore.save();
    }

    res.json({ success: true, synced: scores.length });
  } catch (error) {
    next(error);
  }
};

const getPersonalLeaderboard = async (req, res, next) => {
  try {
    const { gameKey } = req.query;
    if (!Object.prototype.hasOwnProperty.call(gameTitles, gameKey)) {
      return res.status(400).json({ success: false, message: 'Choose a valid game' });
    }

    // This query is limited to the signed-in guest and the selected game.
    const [record, player] = await Promise.all([
      BestScore.findOne({ userId: req.user.id, gameKey }).lean(),
      User.findById(req.user.id).select('name').lean(),
    ]);
    const recentScores = record?.recentScores || [];
    const scoresToRank = recentScores.length > 0
      ? recentScores
      : record
        ? [{
          sessionId: 'legacy-best-score',
          score: record.bestScore,
          playedAt: record.updatedAt || new Date(0),
        }]
        : [];
    const scores = scoresToRank
      .slice()
      .sort((first, second) => second.score - first.score || new Date(second.playedAt) - new Date(first.playedAt));
    const entries = scores.map((score, index) => ({
      rank: index + 1,
      sessionId: score.sessionId,
      score: score.score,
      playedAt: score.playedAt,
    }));

    res.json({
      success: true,
      data: { playerName: player?.name || 'Guest', gameKey, gameTitle: gameTitles[gameKey], entries },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { syncScores, getPersonalLeaderboard };
