export function readStorage(key, fallback) {
  // Browser storage may be disabled or contain invalid JSON; use a safe default.
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The games stay playable when browser storage is unavailable.
  }
}

export function shuffle(items) {
  // Fisher-Yates shuffle: swap each item with a random item before it.
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    const currentItem = result[index];
    result[index] = result[other];
    result[other] = currentItem;
  }

  return result;
}

export function formatClock(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;
  const minuteText = String(minutes).padStart(2, '0');
  const secondText = String(remainingSeconds).padStart(2, '0');

  return `${minuteText}:${secondText}`;
}

export function makeConfig(game) {
  const saved = readStorage(`${game.id}:config`, {});
  const config = {};

  // The game folder lists its own settings and valid options.
  for (const setting of game.settings) {
    const savedValue = saved[setting.key];
    const isValid = setting.options.some(option => option.value === savedValue);
    config[setting.key] = isValid ? savedValue : setting.defaultValue;
  }

  return config;
}

export function bestScoreKey(game, config) {
  // A game's best score is shared across all modes, difficulties, and themes.
  return `${game.id}:best:all`;
}

export function readBestScore(game, config) {
  const key = bestScoreKey(game, config);
  const savedBest = Number(readStorage(key, 0)) || 0;
  const settings = game.settings.filter(setting => (
    ['mode', 'difficulty', 'theme'].includes(setting.key)
  ));

  // Older versions stored separate scores for each setup. Keep the highest one.
  const readOldScores = (index, oldConfig) => {
    if (index === settings.length) {
      const theme = oldConfig.theme || '';
      const oldKey = `${game.id}:best:${oldConfig.mode}:${oldConfig.difficulty}:${theme}`;
      return Number(readStorage(oldKey, 0)) || 0;
    }

    const setting = settings[index];
    return Math.max(...setting.options.map(option => readOldScores(index + 1, {
      ...oldConfig,
      [setting.key]: option.value,
    })));
  };

  const best = Math.max(savedBest, readOldScores(0, {}));
  if (best !== savedBest) writeStorage(key, best);
  return best;
}
