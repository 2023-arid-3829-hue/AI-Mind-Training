import React from 'react';
import { GAME_DATA } from '../data/gameData.js';
import { formatClock } from '../lib/gameStorage.js';

function ResultStat({ label, value }) {
  return (
    <div className="result-stat">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

function getResultDetails(game, result) {
  if (game === 'memory-match') {
    return (
      <>
        <div className="result-row">
          <ResultStat
            label="MATCHED PAIRS"
            value={`${result.correct}/${result.total}`}
          />
          <ResultStat label="ATTEMPTS" value={result.attempts} />
        </div>
        <ResultStat
          label="COMPLETION TIME"
          value={formatClock(result.seconds)}
        />
      </>
    );
  }

  if (game === 'word-hunt') {
    return (
      <div className="result-row">
        <ResultStat label="WORDS FOUND" value={`${result.correct}/8`} />
        <ResultStat label="TIME TAKEN" value={formatClock(result.seconds)} />
      </div>
    );
  }

  if (game === 'ball-tracker') {
    return (
      <div className="result-row">
        <ResultStat label="CORRECT" value={`${result.correct}/10`} />
        <ResultStat label="INCORRECT" value={`${10 - result.correct}/10`} />
      </div>
    );
  }

  return (
    <>
      <div className="result-row">
        <ResultStat
          label="CORRECT ANSWERS"
          value={`${result.correct}/${result.attempts}`}
        />
        <ResultStat label="BEST STREAK" value={result.maxStreak} />
      </div>
      <ResultStat
        label="AVERAGE REACTION TIME"
        value={`${Number(result.reaction || 0).toFixed(1)} sec`}
      />
    </>
  );
}

function getModeDescription(game, config) {
  const settings = [config.mode, config.difficulty];

  if (game === 'memory-match') {
    settings.push(config.theme);
  }

  if (game === 'quick-math') {
    settings.push('60 seconds');
  }

  if (game === 'ball-tracker') {
    settings.push('10 rounds');
  }

  return settings.join(' · ');
}

function getSummary(game, result) {
  if (game === 'word-hunt') {
    return `${result.correct} words × 100 points · No time bonus`;
  }

  if (game === 'ball-tracker') {
    return `${result.correct} correct × 10 points = ${result.score}. Nice tracking!`;
  }

  if (game === 'quick-math') {
    return 'Nice number crunching!';
  }

  return 'Your progress, one game at a time.';
}

export default function ResultsScreen({ game, result, onPlayAgain, onHome }) {
  const meta = GAME_DATA[game];
  if (!result || typeof result.score !== 'number') {
    return (
      <main className="empty">
        <h1>{meta.title}</h1>
        <p>Complete a game to see your results.</p>
        <button className="button primary" type="button" onClick={onPlayAgain}>
          START GAME →
        </button>
      </main>
    );
  }

  // Some game titles read better with "Completed" in the result heading.
  const complete = ['word-hunt', 'ball-tracker'].includes(game) ? 'Completed' : 'Complete';
  const accuracy = game === 'word-hunt' && result.correct === 8 ? '✓' : `${result.accuracy}%`;
  const details = getResultDetails(game, result);
  const modeDescription = getModeDescription(game, result.config);
  const summary = getSummary(game, result);
  const isPerfectWordHunt = game === 'word-hunt' && result.correct === 8;

  return (
    <main className="layout results">
      <section className="result-intro">
        <span className="eyebrow">✧ {meta.title.toUpperCase()}</span>
        <h1>Game {complete}!</h1>
        <p>{modeDescription}</p>
        <div className={`score-card ${game === 'memory-match' ? 'light' : ''}`}>
          <div>
            <small>FINAL SCORE</small>
            <strong>
              {result.score}
              {game === 'ball-tracker' && <sub>/ 100</sub>}
            </strong>
          </div>
          <div className="accuracy">
            <b>{accuracy}</b>
            <small>{isPerfectWordHunt ? 'ALL FOUND' : 'ACCURACY'}</small>
          </div>
        </div>
        <p className="footnote">
          {summary}
          <br />
          Fully offline · Your best stays on this device
        </p>
      </section>
      <section className="result-details">
        {details}
        <div className="personal-best">
          <span className="star">★</span>
          <div>
            <b>
              {result.newBest ? 'PERSONAL BEST' : 'LOCAL BEST'} &nbsp;
              {result.best}
            </b>
            <small>
              Saved on this device · Previous best {result.previous}
            </small>
          </div>
          {result.newBest && <span className="new-best">NEW BEST</span>}
        </div>
        <button className="button primary" type="button" onClick={onPlayAgain}>
          PLAY AGAIN &nbsp;⟳
        </button>
        <button className="button secondary" type="button" onClick={onHome}>
          BACK TO GAMES &nbsp;←
        </button>
      </section>
    </main>
  );
}
