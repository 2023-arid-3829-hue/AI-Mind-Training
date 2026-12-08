import MemoryMatchBoard from './MemoryMatchBoard.jsx';
import HomeIcon from './HomeIcon.jsx';
import SetupInfo from './SetupInfo.jsx';
import { formatClock } from '../../lib/gameStorage.js';

const memoryMatchGame = {
  id: 'memory-match',
  apiKeys: ['memory'],
  title: 'Memory Match',
  category: 'RECALL + FOCUS',
  description: 'Reveal two cards and find every matching pair.',
  setupDescription: 'Turn over two cards at a time and remember what you see.',
  cardDescription: 'Reveal cards and remember every pair.',
  cardClass: 'memory',
  fallbackBestScore: 320,
  playInstructions: 'Matched pairs disappear. Other cards stay in place.',
  setupBadge: '● MEMORY BOOST READY',
  setupFooter: 'Play anywhere · Fully offline',
  settings: [
    {
      key: 'theme',
      label: 'Symbol theme',
      defaultValue: 'animals',
      options: [
        { value: 'animals', title: 'Animals', description: 'Friendly creatures', icon: '🐯' },
        { value: 'fruit', title: 'Fruit', description: 'Colorful favorites', icon: '🍓' },
        { value: 'shapes', title: 'Shapes', description: 'Classic forms', icon: '◆' },
      ],
    },
    {
      key: 'mode',
      label: 'Game Mode',
      defaultValue: 'classic',
      options: [
        { value: 'classic', title: 'Classic', description: 'Complete the whole grid', icon: '◱' },
        { value: 'timed', title: 'Timed', description: 'Find them before time runs out', icon: '◷' },
      ],
    },
    {
      key: 'difficulty',
      label: 'Difficulty',
      defaultValue: 'easy',
      options: [
        { value: 'easy', title: 'Easy', description: '4 × 4 · 8 pairs', icon: '▦' },
        { value: 'hard', title: 'Hard', description: '6 × 6 · 18 pairs', icon: '⚡' },
      ],
    },
  ],
  SetupInfo,
  HomeIcon,
  Board: MemoryMatchBoard,
  hasCombo: false,
  showThirdStat: true,
  scoreCardLight: true,
  getTotal: config => (config.difficulty === 'hard' ? 18 : 8),
  getTimeLimit: config => (config.difficulty === 'hard' ? 180 : 90),
  getSecondStat: (stats, total) => ({
    label: 'MATCHED PAIRS',
    value: `${stats.correct}/${total}`,
  }),
  getThirdStat: ({ stats }) => ({ label: 'ATTEMPTS', value: stats.attempts }),
  getResultRows: result => [
    [
      { label: 'MATCHED PAIRS', value: `${result.correct}/${result.total}` },
      { label: 'ATTEMPTS', value: result.attempts },
    ],
    [{ label: 'COMPLETION TIME', value: formatClock(result.seconds) }],
  ],
  getSummary: () => 'Your progress, one game at a time.',
  getModeDescription: config => `${config.mode} · ${config.difficulty} · ${config.theme}`,
};

export default memoryMatchGame;
