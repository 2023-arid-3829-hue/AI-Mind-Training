import React from 'react';

export default function BallTrackerSetupInfo() {
  return (
    <div className="demo ball-demo">
      <small>ONE BALL. KEEP IT IN SIGHT.</small>
      <div className="cup-art" aria-hidden="true">
        <i />
        <i />
        <i />
        <b />
      </div>
      <b>Watch it hide → Follow the shuffle → Pick a cup</b>
    </div>
  );
}
