import React, { useEffect, useState } from 'react';
import { GAMES } from '../games/index.js';
import { fetchGuestLeaderboard, syncPendingScores } from '../lib/scoreSync.js';

export default function LeaderboardPage({ onNavigate }) {
  const games = Object.values(GAMES);
  const [gameKey, setGameKey] = useState(games[0]?.id || '');
  const [leaderboard, setLeaderboard] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setLeaderboard(null);

    syncPendingScores()
      .then(() => fetchGuestLeaderboard(gameKey))
      .then(payload => {
        if (active) setLeaderboard(payload.data);
      })
      .catch(() => {
        if (active) setError(navigator.onLine
          ? 'The leaderboard could not be loaded. Check your internet and backend connection.'
          : 'Connect to the internet to view the leaderboard. Your game scores are saved on this device.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [gameKey]);

  const selectedGame = games.find(game => game.id === gameKey);

  return (
    <main className="leaderboard-page">
      <span className="eyebrow">MIND·POP SCORES</span>
      <h1>Leaderboard</h1>
      <p className="leaderboard-copy">Your latest five scores for this game, ranked from highest to lowest. Only your scores are shown.</p>
      <label className="leaderboard-select">
        Select a game
        <select value={gameKey} onChange={event => setGameKey(event.target.value)}>
          {games.map(game => <option key={game.id} value={game.id}>{game.title}</option>)}
        </select>
      </label>
      <section className="my-score" aria-label="Your personal leaderboard">
        <div><small>PLAYER</small><strong>{leaderboard?.playerName || 'Guest'}</strong></div>
        <div><small>SCORES SHOWN</small><strong>{leaderboard?.entries.length || 0} / 5</strong></div>
      </section>

      <section className="leaderboard-card" aria-label="Your top game scores">
        <h2>{selectedGame?.title || 'Game'}: Latest 5 Scores</h2>
        {loading && <p role="status">Loading scores…</p>}
        {!loading && error && <p role="status">{error}</p>}
        {!loading && !error && leaderboard?.entries.length === 0 && (
          <p>No scores yet for this game. Play a round to start your personal leaderboard.</p>
        )}
        {!loading && !error && leaderboard?.entries.length > 0 && (
          <ol className="leaderboard-list">
            {leaderboard.entries.map(entry => (
              <li key={entry.sessionId}>
                <span>#{entry.rank} Score</span>
                <strong>{entry.score}</strong>
              </li>
            ))}
          </ol>
        )}
      </section>

      <button className="button secondary" type="button" onClick={() => onNavigate('/')}>Back to games</button>
    </main>
  );
}
