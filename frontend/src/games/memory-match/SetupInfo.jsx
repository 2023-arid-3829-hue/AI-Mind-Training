import React from 'react';

export default function MemoryMatchSetupInfo({ config, best }) {
  return (
    <>
      <div className="best-strip">
        🏆 BEST SCORE <b>{best}</b>
        {config.mode} / {config.difficulty} · On this device
      </div>
      <div className="match-demo">
        <div>
          🐯 → 🦊<b>MISMATCH</b>
          <small>Flips face down again</small>
        </div>
        <div>
          🐯 → 🐯<b>MATCH</b>
          <small>Pair disappears</small>
        </div>
      </div>
    </>
  );
}
