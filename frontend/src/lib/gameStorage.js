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

export function makeConfig(game, meta) {
  const defaults = {
    mode: meta.defaultMode,
    difficulty: meta.defaultDifficulty,
    theme: meta.defaultTheme ?? 'animals',
  };
  // Accept only known settings so old or edited storage cannot break a game.
  const saved = readStorage(`${game}:config`, {});
  const savedModeIsValid = ['classic', 'timed'].includes(saved.mode);
  const savedDifficultyIsValid = ['easy', 'hard'].includes(saved.difficulty);
  const savedThemeIsValid = ['animals', 'fruit', 'shapes'].includes(saved.theme);

  const config = {
    mode: savedModeIsValid ? saved.mode : defaults.mode,
    difficulty: savedDifficultyIsValid
      ? saved.difficulty
      : defaults.difficulty,
    theme: savedThemeIsValid ? saved.theme : defaults.theme,
  };

  // These games have a single mode, so the setup screen cannot change it.
  if (game === 'quick-math') {
    config.mode = 'timed';
  }

  if (game === 'ball-tracker') {
    config.mode = 'classic';
  }

  return config;
}

export function bestScoreKey(game, config) {
  let theme = '';

  if (game === 'memory-match') {
    theme = config.theme;
  }

  return `${game}:best:${config.mode}:${config.difficulty}:${theme}`;
}
