import React from 'react';
import { BestNote, ComboNote } from '../../components/shared/SetupNotes.jsx';

export default function StroopSetupInfo({ config, best }) {
  return (
    <>
      <ComboNote />
      <div className="demo">
        <small>THE WORD SAYS</small>
        <strong className="blue">RED</strong>
        <span>
          ✓ CORRECT
          <br />
          <small>Correct answer: <b className="blue">BLUE</b></small>
        </span>
      </div>
      <BestNote config={config} best={best} />
    </>
  );
}
