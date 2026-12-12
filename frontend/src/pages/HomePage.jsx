import React, { useCallback, useEffect, useState } from 'react';
import { FALLBACK_GAMES } from '../data/fallbackGames.js';
import { fetchGames } from '../lib/api.js';
import { getGameByApiKey } from '../games/index.js';
import { makeConfig, readBestScore } from '../lib/gameStorage.js';

function GameCard({ game, onNavigate }) {
  // The API provides an icon key; use it to find this game's route and local display details.
  const meta = getGameByApiKey(game.iconKey);
  if (!meta) return null;

  const route = meta.id;
  const modeSetting = meta.settings.find(setting => setting.key === 'mode');
  const difficultySetting = meta.settings.find(setting => setting.key === 'difficulty');
  const category = game.categoryLabel || game.category || meta.category;
  const description = game.description || meta.cardDescription;
  const mode = game.mode || modeSetting.defaultValue;
  const difficulty = game.difficulty || difficultySetting.defaultValue;
  const best = readBestScore(meta, makeConfig(meta));
  const title = game.title || meta.title;
  const HomeIcon = meta.HomeIcon;
  const modeAndDifficulty = `${String(mode).toUpperCase()} · ${String(difficulty).toUpperCase()}`;
  const gameSetupPath = `/games/${route}/setup`;

  return (
    <article className={'card ' + meta.cardClass}>
      <div className="summary">
        <div className="illustration" aria-hidden="true">
          <HomeIcon />
        </div>
        <div className="copy">
          <span className="category">{category}</span>
          <h3>{title}</h3>
          <p className="description">{description}</p>
        </div>
      </div>
      <div className="card-footer">
        <div className="details">
          <span>BEST {best}</span>
          <span className="dot" />
          <span className="mode">{modeAndDifficulty}</span>
        </div>
        <button
          className="play"
          type="button"
          onClick={() => onNavigate(gameSetupPath)}
          aria-label={`Play ${title}`}
        >
          PLAY <span aria-hidden="true">▹</span>
        </button>
      </div>
    </article>
  );
}

export default function HomePage({ onNavigate }) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadGames = useCallback(async (signal) => {
    setLoading(true);

    try {
      // Ignore catalog entries that do not have a playable page in this frontend.
      const records = await fetchGames(signal);
      const playableGames = records.filter(game => getGameRoute(game.iconKey));

      if (playableGames.length === 0) {
        // An empty database should still leave every game available to play.
        setGames(FALLBACK_GAMES);
      } else {
        setGames(playableGames);
      }
    } catch (loadError) {
      if (loadError.name === 'AbortError') return;

      // Keep backend details out of the player interface; load the local catalog.
      setGames(FALLBACK_GAMES);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadGames(controller.signal);
    return () => controller.abort();
  }, [loadGames]);

  const hasNoGames = !loading && games.length === 0;
  const hasGames = !loading && games.length > 0;

  return (
    <div className="home-page">
      <header className="header">
        <nav className="navigation" aria-label="Main navigation">
          <a
            className="brand"
            href="/"
            onClick={event => {
              event.preventDefault();
              onNavigate('/');
            }}
            aria-label="Mind Pop home"
          >
            <span className="brand-mark" aria-hidden="true">
              <i /><i /><i />
            </span>
            MIND·POP
          </a>
          <div className="home-links">
            <a className="nav-link" href="#games">All Games</a>
            <a className="nav-link" href="/leaderboard" onClick={event => {
              event.preventDefault();
              onNavigate('/leaderboard');
            }}>Leaderboard</a>
          </div>
        </nav>
        <div className="offline">Five brain games · Ready to play</div>
      </header>

      <main>
        <h1>Ready to level up?</h1>
        <p className="subtitle">Five quick games. One sharper mind.</p>
        <section aria-labelledby="games-heading">
          <div className="section-heading">
            <h2 id="games-heading">Choose your challenge</h2>
            <span className="count">{games.length} GAMES</span>
          </div>
          <div className="games" id="games" aria-live="polite">
            {loading && <p role="status">Loading games…</p>}
            {hasNoGames && <p>No playable games are currently available.</p>}
            {hasGames && games.map(game => (
              <GameCard
                key={game._id || game.iconKey}
                game={game}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
