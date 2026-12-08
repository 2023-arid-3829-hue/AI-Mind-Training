import QuickMathBoard from './QuestionBoard.jsx';
import HomeIcon from './HomeIcon.jsx';
import SetupInfo from './SetupInfo.jsx';
import { formatClock } from '../../lib/gameStorage.js';

const quickMathGame = {
  id: 'quick-math',
  title: 'Quick Math',
  category: 'NUMBERS + SPEED',
  description: 'Solve it fast. Tap the right answer.',
  setupDescription: 'Solve as many equations as you can before time runs out.',
  cardDescription: 'Solve it fast. Tap the right answer.',
  cardClass: 'math',
  fallbackBestScore: 220,
  playInstructions: 'Choose the correct answer and keep your streak going.',
  setupFooter: 'Play anywhere · Fully offline',
  settings: [
    {
      key: 'mode',
      label: 'Game Mode',
      defaultValue: 'timed',
      options: [
        { value: 'timed', title: 'Timed', description: '60 seconds · answer as many as you can', icon: '◷' },
      ],
    },
    {
      key: 'difficulty',
      label: 'Difficulty',
      defaultValue: 'easy',
      options: [
        { value: 'easy', title: 'Easy', description: 'Addition + subtraction · some missing numbers', icon: '▦' },
        { value: 'hard', title: 'Hard', description: 'All four operations · fill in missing numbers', icon: '⚡' },
      ],
    },
  ],
  SetupInfo,
  HomeIcon,
  Board: QuickMathBoard,
  hasCombo: true,
  showThirdStat: true,
  getTotal: () => 20,
  getTimeLimit: () => 60,
  getSecondStat: stats => ({ label: 'STREAK', value: `⚡ ${stats.streak}` }),
  getThirdStat: ({ limit, elapsed }) => ({
    label: 'TIME LEFT',
    value: formatClock(Math.max(0, Math.ceil(limit - elapsed))),
  }),
  getResultRows: result => [
    [
      { label: 'CORRECT ANSWERS', value: `${result.correct}/${result.attempts}` },
      { label: 'BEST STREAK', value: result.maxStreak },
    ],
    [{ label: 'AVERAGE REACTION TIME', value: `${Number(result.reaction || 0).toFixed(1)} sec` }],
  ],
  getSummary: () => 'Nice number crunching!',
  getModeDescription: config => `${config.mode} · ${config.difficulty} · 60 seconds`,
};

export default quickMathGame;
