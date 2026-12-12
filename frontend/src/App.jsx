import React, { useEffect, useState } from 'react';
import AppHeader from './components/AppHeader.jsx';
import GameExperience from './components/shared/GameExperience.jsx';
import HomePage from './pages/HomePage.jsx';
import LeaderboardPage from './pages/LeaderboardPage.jsx';
import { getGame } from './games/index.js';
import { syncPendingScores } from './lib/scoreSync.js';

// Only these screens are valid after a game name in the URL.
const validScreens = new Set(['setup', 'gameplay', 'results']);

// Keep navigation in the URL so browser back and forward work as expected.
export function navigate(path) {
  if (window.location.pathname !== path) window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function getGameRoute(pathname) {
  const pathParts = pathname.split('/').filter(Boolean);
  const isGamePath = pathParts[0] === 'games';
  const hasValidPartCount = pathParts.length === 2 || pathParts.length === 3;

  if (!isGamePath || !hasValidPartCount) {
    return null;
  }

  const gameName = pathParts[1];
  const screenName = pathParts[2] || 'setup';
  const game = getGame(gameName);
  const isKnownScreen = validScreens.has(screenName);

  if (!game || !isKnownScreen) {
    return null;
  }

  return { game, screenName };
}

export default function App() {
  // The current URL decides which page and game screen the player sees.
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    syncPendingScores();
    window.addEventListener('online', syncPendingScores);
    return () => window.removeEventListener('online', syncPendingScores);
  }, []);

  // Listen for browser Back/Forward so React stays in sync with the URL.
  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const isHome = pathname === '/';
  const isLeaderboard = pathname === '/leaderboard';

  // This class lets the home page use its own background and layout styles.
  useEffect(() => {
    document.body.classList.toggle('home-prototype', isHome);
    return () => document.body.classList.remove('home-prototype');
  }, [isHome]);

  const gameRoute = getGameRoute(pathname);
  const game = gameRoute?.game;
  const screen = gameRoute?.screenName;
  const isPlaying = screen === 'gameplay';

  return (
    <div className="app-shell">
      {!isHome && !isLeaderboard && (
        <AppHeader onHome={() => navigate('/')} isPlaying={isPlaying} />
      )}

      {isHome ? (
        <HomePage onNavigate={navigate} />
      ) : isLeaderboard ? (
        <LeaderboardPage onNavigate={navigate} />
      ) : game ? (
        <GameExperience key={game.id} game={game} screen={screen} onNavigate={navigate} />
      ) : (
        <main className="route-empty">
          <h1>Page not found</h1>
          <button
            className="button primary"
            type="button"
            onClick={() => navigate('/')}
          >
            Back to all games
          </button>
        </main>
      )}
    </div>
  );
}
