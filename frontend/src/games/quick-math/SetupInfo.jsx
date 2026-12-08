import React from 'react';
import { BestNote, ComboNote } from '../../components/shared/SetupNotes.jsx';

export default function QuickMathSetupInfo({ config, best }) {
  const easyQuestion = config.difficulty === 'easy';

  return (
    <>
      <ComboNote />
      <div className="demo">
        <small>GIVE YOUR BRAIN A WARM-UP</small>
        <strong>{easyQuestion ? '18 + ? = 35' : '144 ÷ ? = 12'}</strong>
        <span>
          ✓ &nbsp;{easyQuestion ? '17' : '12'}
          <small>+20 points</small>
        </span>
      </div>
      <BestNote config={config} best={best} />
    </>
  );
}
