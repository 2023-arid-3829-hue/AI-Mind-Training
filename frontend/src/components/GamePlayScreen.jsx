import React, { useCallback, useEffect, useRef, useState } from "react";
import { GAME_DATA } from "../data/gameData.js";
import {
  bestScoreKey,
  formatClock,
  readStorage,
  writeStorage,
} from "../lib/gameStorage.js";
import QuestionBoard from "./boards/QuestionBoard.jsx";
import MemoryMatchBoard from "./boards/MemoryMatchBoard.jsx";
import WordHuntBoard from "./boards/WordHuntBoard.jsx";
import BallTrackerBoard from "./boards/BallTrackerBoard.jsx";

function initialStats(game, config) {
  // Shared score fields let every board report results in the same format.
  let totalQuestions = 20;

  if (game === 'memory-match') {
    totalQuestions = config.difficulty === 'hard' ? 18 : 8;
  } else if (game === 'word-hunt') {
    totalQuestions = 8;
  } else if (game === 'ball-tracker') {
    totalQuestions = 10;
  }

  return {
    score: 0,
    correct: 0,
    attempts: 0,
    streak: 0,
    maxStreak: 0,
    total: totalQuestions,
    round: 1,
    reactions: 0,
  };
}

function timeLimit(game, config) {
  if (game === 'memory-match') {
    return config.difficulty === 'hard' ? 180 : 90;
  }

  if (game === 'word-hunt') {
    return config.difficulty === 'hard' ? 180 : 120;
  }

  return 60;
}

function getSecondStat(game, stats) {
  if (game === 'memory-match') {
    return { label: 'MATCHED PAIRS', value: `${stats.correct}/${stats.total}` };
  }

  if (game === 'word-hunt') {
    return { label: 'WORDS FOUND', value: `${stats.correct}/${stats.total}` };
  }

  if (game === 'ball-tracker') {
    return { label: 'ROUND', value: `${stats.round}/${stats.total}` };
  }

  return { label: 'STREAK', value: `⚡ ${stats.streak}` };
}

function getThirdStat(game, stats, timed, limit, elapsed) {
  if (game === 'memory-match') {
    return { label: 'ATTEMPTS', value: stats.attempts };
  }

  if (timed) {
    const secondsLeft = Math.max(0, Math.ceil(limit - elapsed));
    return { label: 'TIME LEFT', value: formatClock(secondsLeft) };
  }

  return {
    label: 'QUESTION',
    value: `${Math.min(stats.attempts + 1, 20)}/20`,
  };
}

function getBoardType(game) {
  if (game === 'stroop' || game === 'quick-math') return 'questions';
  if (game === 'memory-match') return 'memory';
  if (game === 'word-hunt') return 'words';
  if (game === 'ball-tracker') return 'ball';
  return null;
}

export default function GamePlayScreen({ game, config, onFinish }) {
  const meta = GAME_DATA[game];
  const timed = config.mode === 'timed';
  const limit = timeLimit(game, config);
  const statsRef = useRef(initialStats(game, config));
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
    const previous = Number(readStorage(bestScoreKey(game, config), 0)) || 0;
    const reaction = current.attempts
      ? current.reactions / current.attempts
      : 0;
    // Word Hunt only records words the player finds, so compare against all targets.
    const totalAnswers = game === 'word-hunt' ? current.total : current.attempts;
    const accuracy = totalAnswers
      ? Math.round((current.correct / totalAnswers) * 100)
      : 0;
    const result = {
      ...current,
      seconds,
      reaction,
      accuracy,
      previous,
      best: Math.max(previous, current.score),
      newBest: current.score > previous,
      config,
    };
    writeStorage(bestScoreKey(game, config), result.best);
    writeStorage(`${game}:result`, result);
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

  const secondStat = getSecondStat(game, stats);
  const thirdStat = getThirdStat(game, stats, timed, limit, elapsed);
  const boardType = getBoardType(game);
  const showThirdStat = game !== 'word-hunt' && game !== 'ball-tracker';
  const hasCombo = game === 'stroop' || game === 'quick-math';
  const progress = Math.min(
    100,
    (100 * stats.correct) / Math.max(1, stats.total),
  );

  function renderBoard() {
    if (boardType === 'questions') {
      return (
        <QuestionBoard
          game={game}
          config={config}
          onAnswer={recordAnswer}
          onFinish={finishGame}
        />
      );
    }

    if (boardType === 'memory') {
      return (
        <MemoryMatchBoard
          config={config}
          onAnswer={recordAnswer}
          onAddPoints={addPoints}
          onFinish={finishGame}
        />
      );
    }

    if (boardType === 'words') {
      return (
        <WordHuntBoard
          config={config}
          paused={paused}
          onAnswer={recordAnswer}
          onFinish={finishGame}
        />
      );
    }

    if (boardType === 'ball') {
      return (
        <BallTrackerBoard
          config={config}
          round={stats.round}
          onAnswer={recordAnswer}
          onNextRound={setRound}
          onFinish={finishGame}
        />
      );
    }

    return <p>This game board is not available.</p>;
  }

  return (
    <main className="layout play-layout">
      <aside>
        <h1>{meta.title}</h1>
        <div className="stats">
          <div>
            <small>SCORE</small>
            <b>{stats.score}</b>
          </div>
          <div>
            <small>{secondStat.label}</small>
            <b>{secondStat.value}</b>
          </div>
          {showThirdStat && (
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
        {hasCombo && (
          <div className="combo-bar">
            {stats.streak >= 5
              ? "×2 COMBO ACTIVE · 5+ CORRECT IN A ROW"
              : "×1 COMBO · BUILD A STREAK OF 5"}
          </div>
        )}
        <p className="instructions">{meta.playInstructions}</p>
        {timed && (
          <p className="footnote">
            Time left: {formatClock(Math.max(0, Math.ceil(limit - elapsed)))}
          </p>
        )}
        {game === "word-hunt" && (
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
        {renderBoard()}
      </section>
    </main>
  );
}
