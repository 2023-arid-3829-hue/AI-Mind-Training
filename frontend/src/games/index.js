import ballTracker from './ball-tracker/game.js';
import memoryMatch from './memory-match/game.js';
import quickMath from './quick-math/game.js';
import stroop from './stroop/game.js';
import wordHunt from './word-hunt/game.js';

// Each game is defined in its own folder. This list makes games easy to find and register.
export const GAMES = {
  [stroop.id]: stroop,
  [memoryMatch.id]: memoryMatch,
  [wordHunt.id]: wordHunt,
  [quickMath.id]: quickMath,
  [ballTracker.id]: ballTracker,
};

export const GAME_IDS = Object.keys(GAMES);

export function getGame(gameId) {
  return GAMES[gameId];
}

export function getGameByApiKey(iconKey) {
  const key = String(iconKey || '').trim().toLowerCase();

  return Object.values(GAMES).find(game => (
    game.id === key || game.apiKeys?.includes(key)
  ));
}
