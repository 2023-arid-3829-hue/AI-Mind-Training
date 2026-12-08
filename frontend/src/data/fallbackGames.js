import { GAMES } from '../games/index.js';

// Build the offline catalog from the game information stored in each game folder.
export const FALLBACK_GAMES = Object.values(GAMES).map(game => {
  const defaultMode = game.settings.find(setting => setting.key === 'mode');
  const defaultDifficulty = game.settings.find(setting => setting.key === 'difficulty');

  return {
    title: game.title,
    description: game.cardDescription,
    category: game.category,
    categoryLabel: game.category,
    mode: defaultMode.options.find(option => option.value === defaultMode.defaultValue).title,
    difficulty: defaultDifficulty.options.find(option => option.value === defaultDifficulty.defaultValue).title,
    bestScore: game.fallbackBestScore,
    iconKey: game.id,
  };
});
