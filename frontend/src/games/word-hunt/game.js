import WordHuntBoard from './WordHuntBoard.jsx';
import HomeIcon from './HomeIcon.jsx';
import SetupInfo from './SetupInfo.jsx';
import { formatClock } from '../../lib/gameStorage.js';

const wordHuntGame = {
  id: 'word-hunt',
  title: 'Word Hunt',
  category: 'FOCUS + RECALL',
  description: 'Spot hidden words in the letter grid.',
  setupDescription: 'Drag across letters to find each hidden word.',
  cardDescription: 'Find hidden words in a letter grid.',
  cardClass: 'word',
  fallbackBestScore: 500,
  playInstructions: 'Click and drag across letters, or use the keyboard to select a word.',
  setupFooter: 'Play anywhere · Fully offline',
  settings: [
    {
      key: 'mode',
      label: 'Game Mode',
      defaultValue: 'classic',
      options: [
        { value: 'classic', title: 'Classic', description: 'No time limit · find all words', icon: '◱' },
        { value: 'timed', title: 'Timed', description: 'Find them before time runs out', icon: '◷' },
      ],
    },
    {
      key: 'difficulty',
      label: 'Difficulty',
      defaultValue: 'easy',
      options: [
        { value: 'easy', title: 'Easy', description: '6 × 6 grid · horizontal + vertical', icon: '▦' },
        { value: 'hard', title: 'Hard', description: '8 × 8 grid · includes diagonal', icon: '⚡' },
      ],
    },
  ],
  SetupInfo,
  HomeIcon,
  Board: WordHuntBoard,
  hasCombo: false,
  showThirdStat: false,
  completeTitle: 'Completed',
  canPause: true,
  getTotal: () => 8,
  getAccuracyTotal: stats => stats.total,
  getTimeLimit: config => (config.difficulty === 'hard' ? 180 : 120),
  getSecondStat: (stats, total) => ({
    label: 'WORDS FOUND',
    value: `${stats.correct}/${total}`,
  }),
  getResultRows: result => [[
    { label: 'WORDS FOUND', value: `${result.correct}/8` },
    { label: 'TIME TAKEN', value: formatClock(result.seconds) },
  ]],
  getSummary: result => `${result.correct} words × 100 points · No time bonus`,
  getModeDescription: config => `${config.mode} · ${config.difficulty}`,
  getAccuracy: result => (result.correct === 8 ? '✓' : `${result.accuracy}%`),
  getAccuracyLabel: result => (result.correct === 8 ? 'ALL FOUND' : 'ACCURACY'),
};

export default wordHuntGame;
