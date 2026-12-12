import React from 'react';

function ResultStat({ label, value }) {
  return (
    <div className="result-stat">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

export default function ResultsScreen({ game, result, onPlayAgain, onHome }) {
  if (!result || typeof result.score !== 'number') {
    return (
      <main className="empty">
        <h1>{game.title}</h1>
        <p>Complete a game to see your results.</p>
        <button className="button primary" type="button" onClick={onPlayAgain}>
          START GAME →
        </button>
      </main>
    );
  }

  const complete = game.completeTitle || 'Complete';
  const accuracy = game.getAccuracy ? game.getAccuracy(result) : `${result.accuracy}%`;
  const accuracyLabel = game.getAccuracyLabel
    ? game.getAccuracyLabel(result)
    : 'ACCURACY';
  const resultRows = game.getResultRows(result);

  return (
    <main className="layout results">
      <section className="result-intro">
        <span className="eyebrow">✧ {game.title.toUpperCase()}</span>
        <h1>Game {complete}!</h1>
        <p>{game.getModeDescription(result.config)}</p>
        <div className={`score-card ${game.scoreCardLight ? 'light' : ''}`}>
          <div>
            <small>FINAL SCORE</small>
            <strong>
              {result.score}
              {game.scoreSuffix && <sub>{game.scoreSuffix}</sub>}
            </strong>
          </div>
          <div className="accuracy">
            <b>{accuracy}</b>
            <small>{accuracyLabel}</small>
          </div>
        </div>
        <p className="footnote">
          {game.getSummary(result)}
          <br />
          Your score is saved on this device and syncs when you are online.
        </p>
      </section>
      <section className="result-details">
        {resultRows.map((row, rowIndex) => (
          <div className={row.length > 1 ? 'result-row' : ''} key={rowIndex}>
            {row.map(stat => (
              <ResultStat key={stat.label} label={stat.label} value={stat.value} />
            ))}
          </div>
        ))}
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
