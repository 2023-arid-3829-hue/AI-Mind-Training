import React from 'react';

export default function BallTrackerHomeIcon() {
  return (
    <div className="home-cup">
      <svg viewBox="0 0 88 88" focusable="false">
        <ellipse cx="44" cy="74" rx="37" ry="6" fill="#20183d" opacity=".15" />
        <g fill="#f0445a" stroke="#fff" strokeWidth="1.5">
          <path d="M12 37h15l5 31H6z" />
          <path d="M36 20h17l6 36H30z" />
          <path d="M63 37h15l5 31H57z" />
        </g>
        <g stroke="#fff" strokeWidth="3" opacity=".55">
          <path d="m14 43-2 17M38 27l-2 19M65 43l-2 17" />
        </g>
        <g fill="#ff768a">
          <rect x="5" y="66" width="29" height="6" rx="2" />
          <rect x="28" y="54" width="33" height="6" rx="2" />
          <rect x="56" y="66" width="29" height="6" rx="2" />
        </g>
        <circle cx="44" cy="70" r="8" fill="#ffc83d" />
        <circle cx="42" cy="67" r="2.3" fill="#fff0ab" />
      </svg>
    </div>
  );
}
