import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  bestScoreKey,
  formatClock,
  readBestScore,
  readStorage,
  writeStorage,
} from '../../lib/gameStorage.js';
import { syncPendingScores } from '../../lib/scoreSync.js';

function createInitialStats(total) {
  return {
    score: 0,
    correct: 0,
    attempts: 0,
    streak: 0,
    maxStreak: 0,
    total,
    round: 1,
    reactions: 0,
  };
}

export default function GamePlayScreen({ game, config, onFinish }) {
  const timed = config.mode === 'timed';
  const total = game.getTotal(config);
  const limit = game.getTimeLimit(config);
  const statsRef = useRef(createInitialStats(total));
  const [stats, setStats] = useState(statsRef.current);
  const startedAt = useRef(performance.now());
  const pausedAt = useRef(null);
  const pauseTotal = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const finished = useRef(false);

  const readElapsed = useCallback(() => {
    // performance.now() is monotonic, so system clock changes do not affect timing.
    const now = pausedAt.current ?? performance.now();
    return Math.max(0, (now - startedAt.current - pauseTotal.current) / 1000);
  }, []);

  const updateStats = useCallback((nextStats) => {
    // Keep the ref and React state in sync. The ref is available immediately.
    statsRef.current = nextStats;
    setStats(nextStats);
    return nextStats;
  }, []);

  const finishGame = useCallback(() => {
    // Several events can finish a game close together; save its result only once.
    if (finished.current) return;
    finished.current = true;
    const current = statsRef.current;
    const seconds = readElapsed();
    const previous = readBestScore(game, config);
    const accuracyCount = game.getAccuracyTotal
      ? game.getAccuracyTotal(current)
      : current.attempts;
    const accuracy = accuracyCount
      ? Math.round((current.correct / accuracyCount) * 100)
      : 0;
    const result = {
      ...current,
      seconds,
      reaction: current.attempts ? current.reactions / current.attempts : 0,
      accuracy,
      previous,
      best: Math.max(previous, current.score),
      newBest: current.score > previous,
      config,
    };
    writeStorage(bestScoreKey(game, config), result.best);
    writeStorage(`${game.id}:result`, result);
    // Keep a local outbox entry. The sync helper sends it only when online.
    const savedOutbox = readStorage('score-sync-outbox', []);
    const outbox = Array.isArray(savedOutbox) ? savedOutbox : [];
    const sessionId = window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    outbox.push({
      sessionId,
      gameKey: game.id,
      score: current.score,
      accuracy,
      duration: Math.round(seconds),
      playedAt: new Date().toISOString(),
    });
    writeStorage('score-sync-outbox', outbox);
    syncPendingScores();
    onFinish();
  }, [config, game, onFinish, readElapsed]);
  const recordAnswer = useCallback(
    ({
      correct,
      points = 0,
      reaction = 0,
      combo = false,
      countAttempt = 1,
    }) => {
      // Update the ref immediately so timers always read the newest game score.
      const current = statsRef.current;
      let nextStreak = current.streak;

      if (combo && correct) {
        nextStreak += 1;
      } else if (combo && !correct) {
        nextStreak = 0;
      }

      let pointsAwarded = 0;
      if (correct) {
        pointsAwarded = typeof points === 'function'
          ? points(nextStreak)
          : points;
      }

      const nextStats = {
        ...current,
        score: current.score + pointsAwarded,
        correct: current.correct + (correct ? 1 : 0),
        attempts: current.attempts + countAttempt,
        streak: nextStreak,
        maxStreak: Math.max(current.maxStreak, nextStreak),
        reactions: current.reactions + reaction,
      };

      updateStats(nextStats);

      return {
        points: pointsAwarded,
        attempts: nextStats.attempts,
        stats: nextStats,
      };
    },
    [updateStats],
  );

  const addPoints = useCallback((points) => {
    const nextStats = {
      ...statsRef.current,
      score: statsRef.current.score + points,
    };
    updateStats(nextStats);
  }, [updateStats]);

  const setRound = useCallback((round) => {
    const nextStats = { ...statsRef.current, round };
    updateStats(nextStats);
  }, [updateStats]);

  useEffect(() => {
    if (paused || finished.current) return undefined;
    const interval = window.setInterval(() => {
      const seconds = readElapsed();
      setElapsed(seconds);
      if (timed && seconds >= limit) finishGame();
    }, 150);
    return () => window.clearInterval(interval);
  }, [finishGame, limit, paused, readElapsed, timed]);

  const togglePause = useCallback(() => {
    if (pausedAt.current === null) {
      pausedAt.current = performance.now();
      setPaused(true);
    } else {
      pauseTotal.current += performance.now() - pausedAt.current;
      pausedAt.current = null;
      setPaused(false);
    }
  }, []);

  const secondStat = game.getSecondStat(stats, total);
  const thirdStat = game.showThirdStat
    ? game.getThirdStat({ stats, timed, limit, elapsed })
    : null;
  const Board = game.Board;
  const progress = Math.min(
    100,
    (100 * stats.correct) / Math.max(1, total),
  );

  return (
    <main className="layout play-layout">
      <aside>
        <h1>{game.title}</h1>
        <div className="stats">
          <div>
            <small>SCORE</small>
            <b>{stats.score}</b>
          </div>
          <div>
            <small>{secondStat.label}</small>
            <b>{secondStat.value}</b>
          </div>
          {thirdStat && (
            <div>
              <small>{thirdStat.label}</small>
              <b>{thirdStat.value}</b>
            </div>
          )}
        </div>
        <div className="progress">
          <i style={{ width: `${progress}%` }} />
        </div>
        <div className="mode-bar">
          <span>● {config.mode} mode</span>
          <span>{config.difficulty}</span>
        </div>
        {game.hasCombo && (
          <div className="combo-bar">
            {stats.streak >= 5
              ? "×2 COMBO ACTIVE · 5+ CORRECT IN A ROW"
              : "×1 COMBO · BUILD A STREAK OF 5"}
          </div>
        )}
        <p className="instructions">{game.playInstructions}</p>
        {timed && (
          <p className="footnote">
            Time left: {formatClock(Math.max(0, Math.ceil(limit - elapsed)))}
          </p>
        )}
        {game.canPause && (
          <button className="button quiet" type="button" onClick={togglePause}>
            {paused ? "▶ Resume" : "Ⅱ Pause"}
          </button>
        )}
      </aside>
      <section
        id="board"
        aria-label="Game board"
        className={paused ? "paused" : ""}
      >
        <Board
          config={config}
          paused={paused}
          round={stats.round}
          onAnswer={recordAnswer}
          onAddPoints={addPoints}
          onNextRound={setRound}
          onFinish={finishGame}
        />
      </section>
    </main>
  );
}
