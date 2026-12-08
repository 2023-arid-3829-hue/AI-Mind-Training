import BallTrackerBoard from './BallTrackerBoard.jsx';
import HomeIcon from './HomeIcon.jsx';
import SetupInfo from './SetupInfo.jsx';

const ballTrackerGame = {
  id: 'ball-tracker',
  title: 'Ball Tracker',
  category: 'TRACKING + FOCUS',
  description: 'Keep your eyes on the cup. Find the hidden ball.',
  setupDescription: 'Watch the ball, follow the shuffle, and pick the right cup.',
  cardDescription: 'Follow the cup. Find the hidden ball.',
  cardClass: 'ball',
  fallbackBestScore: 70,
  playInstructions: 'Watch the reveal. Follow the shuffle. Pick a cup.',
  setupFooter: 'Play anywhere · Fully offline',
  settings: [
    {
      key: 'mode',
      label: 'Game Mode',
      defaultValue: 'classic',
      options: [
        { value: 'classic', title: 'Classic', description: '10 rounds · +10 per correct answer', icon: '◈' },
      ],
    },
    {
      key: 'difficulty',
      label: 'Difficulty',
      defaultValue: 'easy',
      options: [
        { value: 'easy', title: 'Easy', description: '3 cups · slow shuffle · a gentle start', icon: '▦' },
        { value: 'hard', title: 'Hard', description: '4 cups · fast shuffle · a sharper challenge', icon: '⚡' },
      ],
    },
  ],
  SetupInfo,
  HomeIcon,
  Board: BallTrackerBoard,
  hasCombo: false,
  showThirdStat: false,
  completeTitle: 'Completed',
  scoreSuffix: '/ 100',
  getTotal: () => 10,
  getTimeLimit: () => 60,
  getSecondStat: (stats, total) => ({
    label: 'ROUND',
    value: `${stats.round}/${total}`,
  }),
  getResultRows: result => [[
    { label: 'CORRECT', value: `${result.correct}/10` },
    { label: 'INCORRECT', value: `${10 - result.correct}/10` },
  ]],
  getSummary: result => `${result.correct} correct × 10 points = ${result.score}. Nice tracking!`,
  getModeDescription: config => `${config.mode} · ${config.difficulty} · 10 rounds`,
};

export default ballTrackerGame;
