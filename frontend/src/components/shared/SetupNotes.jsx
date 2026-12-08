import React from 'react';

export function ComboNote() {
  return (
    <div className="note">
      <b className="mini">×2</b>
      <div>
        <strong>Combo multiplier</strong>
        <small>
          5 correct in a row = ×2 points.
          <br />A mistake resets your streak.
        </small>
      </div>
    </div>
  );
}

export function BestNote({ config, best }) {
  return (
    <div className="note">
      <b className="star">★</b>
      <div>
        <strong>PERSONAL BEST &nbsp; {best}</strong>
        <small>
          {config.mode} · {config.difficulty} · Saved on this device
        </small>
      </div>
    </div>
  );
}
