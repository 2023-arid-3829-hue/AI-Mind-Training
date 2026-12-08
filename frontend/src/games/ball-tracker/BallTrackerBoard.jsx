import React, { useEffect, useState } from 'react';

function wait(milliseconds) {
  return new Promise(resolve => window.setTimeout(resolve, milliseconds));
}

function createCupIds(count) {
  return Array.from({ length: count }, (_, index) => index);
}

function getPhaseTitle(phase) {
  if (phase === 'watch') return 'Watch the ball';
  if (phase === 'shuffle') return 'Follow the shuffle';
  if (phase === 'ready') return 'Where is the ball?';
  return 'Round complete';
}

function getCupClassName(phase, cupId, winningCup) {
  const isRevealed = phase === 'watch' || phase === 'answered';

  if (isRevealed && cupId === winningCup) {
    return 'cup-button lift';
  }

  return 'cup-button';
}

export default function BallTrackerBoard({ config, round, onAnswer, onNextRound, onFinish }) {
  const count = config.difficulty === 'hard' ? 4 : 3;
  const ids = createCupIds(count);
  const [order, setOrder] = useState(ids);
  const [winning, setWinning] = useState(null);
  const [phase, setPhase] = useState('watch');
  const [hint, setHint] = useState('Watch it hide → Follow the shuffle');
  const [feedback, setFeedback] = useState('Keep your eyes on the cup.');
  const [selected, setSelected] = useState(null);
  const [showBall, setShowBall] = useState(true);

  useEffect(() => {
    // Each round: reveal the ball, hide it, shuffle cups, then let the player choose.
    let active = true;
    async function runShuffle() {
      const hiddenCup = Math.floor(Math.random() * count);
      let nextOrder = [...ids];
      setWinning(hiddenCup);
      setOrder(nextOrder);
      setSelected(null);
      setShowBall(true);
      setPhase('watch');
      setHint('Watch it hide → Follow the shuffle');
      setFeedback('Keep your eyes on the cup.');
      await wait(1400);
      if (!active) return;
      setShowBall(false);
      await wait(450);
      if (!active) return;
      setPhase('shuffle');
      const swaps = count === 4 ? 8 : 5;
      for (let index = 0; index < swaps; index += 1) {
        const first = Math.floor(Math.random() * count);
        const second = (first + 1 + Math.floor(Math.random() * (count - 1))) % count;

        // Swap the cups' screen positions while keeping each cup's identity.
        [nextOrder[first], nextOrder[second]] = [nextOrder[second], nextOrder[first]];
        setOrder([...nextOrder]);
        await wait(count === 4 ? 420 : 700);
        if (!active) return;
      }

      if (!active) return;
      setPhase('ready');
      setHint('Shuffle stopped. Pick the cup hiding the ball.');
    }

    runShuffle();
    return () => {
      // Stop this round from updating the screen after the player leaves it.
      active = false;
    };
  }, [count, round]);

  function chooseCup(cupId) {
    if (phase !== 'ready' || winning === null) return;

    const correct = cupId === winning;
    setSelected(cupId);
    setShowBall(true);
    setPhase('answered');
    setHint(`The ball was under cup ${order.indexOf(winning) + 1}`);

    if (correct) {
      setFeedback('✓ Correct! +10 points');
    } else {
      setFeedback('Not quite. Watch closely next round.');
    }

    onAnswer({ correct, points: 10 });
  }

  function goToNextRound() {
    if (phase !== 'answered') return;
    if (round >= 10) {
      onFinish();
      return;
    }

    onNextRound(round + 1);
  }

  const title = getPhaseTitle(phase);
  const wasWrong = phase === 'answered' && selected !== winning;
  const feedbackClass = wasWrong
    ? 'ball-feedback wrong-feedback'
    : 'ball-feedback';

  return (
    <>
      <div className="ball-stage">
        <p>ROUND {round} OF 10</p>
        <h2>{title}</h2>

        <div className="cup-track" style={{ '--cups': count }}>
          {ids.map(cupId => {
            const cupPosition = order.indexOf(cupId);
            const cupNumber = cupPosition + 1;
            const cupClassName = getCupClassName(phase, cupId, winning);
            const ballIsVisible = showBall && winning === cupId;

            return (
              <button
                key={cupId}
                className={cupClassName}
                data-cup={cupId}
                type="button"
                disabled={phase !== 'ready'}
                aria-label={`Select cup ${cupNumber}`}
                style={{ '--slot': cupPosition, '--cups': count }}
                onClick={() => chooseCup(cupId)}
              >
                <span className="cup-shape" />
                <span className="ball-dot" hidden={!ballIsVisible} />
                <b>{cupNumber}</b>
              </button>
            );
          })}
        </div>

        <p>{hint}</p>
      </div>

      <div className={feedbackClass} role="status" aria-live="polite">
        {feedback}
      </div>

      <button
        className="button primary"
        type="button"
        disabled={phase !== 'answered'}
        onClick={goToNextRound}
      >
        {round >= 10 ? 'VIEW RESULTS →' : 'NEXT ROUND →'}
      </button>
    </>
  );
}
