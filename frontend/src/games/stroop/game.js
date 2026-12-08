import StroopBoard from './Board.jsx';
import HomeIcon from './HomeIcon.jsx';
import SetupInfo from './SetupInfo.jsx';
import { formatClock } from '../../lib/gameStorage.js';

const stroopGame = {
  id: 'stroop',
  title: 'Stroop Challenge',
  category: 'FOCUS + SPEED',
  description: 'Select the color of the text, not the word.',
  setupDescription: 'Ignore the word. Choose the ink color as quickly as you can.',
  cardDescription: 'Ignore the word. Tap the ink color fast.',
  cardClass: 'stroop',
  fallbackBestScore: 380,
  playInstructions: 'Choose the text color — ignore what the word says.',
  setupFooter: null,
  settings: [
    {
      key: 'mode',
      label: 'Game Mode',
      defaultValue: 'classic',
      options: [
        { value: 'classic', title: 'Classic', description: '20 focused rounds', icon: '◩' },
        { value: 'timed', title: 'Timed', description: 'Race the clock · 60 seconds', icon: '◷' },
      ],
    },
    {
      key: 'difficulty',
      label: 'Difficulty',
      defaultValue: 'hard',
      options: [
        { value: 'easy', title: 'Easy', description: '3 colors · relaxed', icon: '▦' },
        { value: 'hard', title: 'Hard', description: '4 colors · rapid mix', icon: '⚡' },
      ],
    },
  ],
  SetupInfo,
  HomeIcon,
  Board: StroopBoard,
  hasCombo: true,
  showThirdStat: true,
  getTotal: () => 20,
  getTimeLimit: () => 60,
  getSecondStat: stats => ({ label: 'STREAK', value: `⚡ ${stats.streak}` }),
  getThirdStat: ({ stats, timed, limit, elapsed }) => {
    if (timed) {
      return { label: 'TIME LEFT', value: formatClock(Math.max(0, Math.ceil(limit - elapsed))) };
    }

    return { label: 'QUESTION', value: `${Math.min(stats.attempts + 1, 20)}/20` };
  },
  getResultRows: result => [
    [
      { label: 'CORRECT ANSWERS', value: `${result.correct}/${result.attempts}` },
      { label: 'BEST STREAK', value: result.maxStreak },
    ],
    [{ label: 'AVERAGE REACTION TIME', value: `${Number(result.reaction || 0).toFixed(1)} sec` }],
  ],
  getSummary: () => 'Your progress, one game at a time.',
  getModeDescription: config => `${config.mode} · ${config.difficulty}`,
};

export default stroopGame;
