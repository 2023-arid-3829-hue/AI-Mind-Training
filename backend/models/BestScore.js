const mongoose = require('mongoose');

const playedScoreSchema = new mongoose.Schema({
  sessionId: { type: String, required: true },
  score: { type: Number, required: true, min: 0 },
  accuracy: { type: Number, min: 0, max: 100, default: 0 },
  duration: { type: Number, min: 0, default: 0 },
  playedAt: { type: Date, required: true },
}, { _id: false });

const bestScoreSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Game key is the frontend game ID, so difficulty and mode never split a game's ranking.
  gameKey: { type: String, required: true, trim: true },
  bestScore: { type: Number, required: true, min: 0, default: 0 },
  accuracy: { type: Number, min: 0, max: 100, default: 0 },
  duration: { type: Number, min: 0, default: 0 },
  updatedAt: { type: Date, default: Date.now },
  // Keep the five latest plays so they can be ranked for this game.
  recentScores: { type: [playedScoreSchema], default: [] },
  // Retain recent IDs so a retried sync cannot add the same play twice.
  processedSessionIds: { type: [String], default: [] },
});

bestScoreSchema.index({ userId: 1, gameKey: 1 }, { unique: true });
bestScoreSchema.index({ gameKey: 1, bestScore: -1, updatedAt: 1 });

module.exports = mongoose.model('BestScore', bestScoreSchema);
