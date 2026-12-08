import React, { useEffect, useMemo, useRef, useState } from 'react';
import { shuffle } from '../../lib/gameStorage.js';

const ANIMALS = [
  { icon: '🦁', name: 'Lion' },
  { icon: '🐻', name: 'Bear' },
  { icon: '🦊', name: 'Fox' },
  { icon: '🐱', name: 'Cat' },
  { icon: '🐶', name: 'Dog' },
  { icon: '🦉', name: 'Owl' },
  { icon: '🐼', name: 'Panda' },
  { icon: '🐯', name: 'Tiger' },
  { icon: '🐺', name: 'Wolf' },
  { icon: '🦌', name: 'Deer' },
  { icon: '🐴', name: 'Horse' },
  { icon: '🐰', name: 'Rabbit' },
  { icon: '🐨', name: 'Koala' },
  { icon: '🦦', name: 'Otter' },
  { icon: '🦓', name: 'Zebra' },
  { icon: '🦄', name: 'Unicorn' },
  { icon: '🦭', name: 'Seal' },
  { icon: '🐭', name: 'Mouse' },
];
const FRUIT = ['🍎','🍏','🍊','🍋','🍌','🍉','🍇','🍓','🍒','🍑','🍍','🥝','🥭','🫐','🍈','🥥','🍐','🍅'];
const SHAPES = ['●','■','▲','◆','★','♥','✦','✨','○','□','△','◇','☆','♡','✷','✶','⬟','⬡'];
const TONES = 8;

function createDeck(pairCount) {
  const pairIds = [];

  for (let pairId = 0; pairId < pairCount; pairId += 1) {
    pairIds.push(pairId, pairId);
  }

  return shuffle(pairIds);
}

function createCardTones(deck, pairCount) {
  // The two cards in a pair get different tones so color cannot reveal a match.
  const tonesForEachPair = Array.from({ length: pairCount }, () => {
    const firstTone = Math.floor(Math.random() * TONES);
    let secondTone = Math.floor(Math.random() * (TONES - 1));

    if (secondTone >= firstTone) {
      secondTone += 1;
    }

    return [firstTone, secondTone];
  });

  const cardsSeenByPair = Array(pairCount).fill(0);

  return deck.map(pairId => {
    const cardNumber = cardsSeenByPair[pairId];
    cardsSeenByPair[pairId] += 1;
    return tonesForEachPair[pairId][cardNumber];
  });
}

function getThemeItems(theme) {
  if (theme === 'animals') return ANIMALS;
  if (theme === 'fruit') {
    return FRUIT.map(icon => ({ icon, name: 'Fruit' }));
  }

  return SHAPES.map(icon => ({ icon, name: 'Shape' }));
}

function MemoryCard({ index, item, tone, isOpen, isMatched, theme, onChoose }) {
  let className = `memory-card tone-${tone}`;

  if (isOpen || isMatched) {
    className += ' flipped';
  }

  if (isMatched) {
    className += ' matched';
  }

  return (
    <button
      type="button"
      className={className}
      data-card={index}
      aria-label={isMatched ? 'Matched pair' : `Reveal ${item.name} card`}
      disabled={isMatched}
      onClick={() => onChoose(index)}
    >
      <span className="back" aria-hidden="true">
        <span className="memory-back-mark">✦</span>
        <small>FLIP</small>
      </span>
      <span className="face" aria-hidden="true">
        <span className="face-icon">{item.icon}</span>
        {theme === 'animals' && <small>{item.name}</small>}
      </span>
    </button>
  );
}

export default function MemoryMatchBoard({ config, onAnswer, onAddPoints, onFinish }) {
  const pairCount = config.difficulty === 'hard' ? 18 : 8;
  const deck = useMemo(() => createDeck(pairCount), [pairCount]);
  // Give each card its own color tone, so a matching pair is not identifiable by color.
  const cardTones = useMemo(
    () => createCardTones(deck, pairCount),
    [deck, pairCount],
  );
  const [open, setOpen] = useState([]);
  const [matched, setMatched] = useState(() => new Set());
  const [locked, setLocked] = useState(false);
  const [status, setStatus] = useState('Flip two cards to find a matching pair');
  const items = getThemeItems(config.theme);
  const timer = useRef(null);

  useEffect(() => {
    return () => window.clearTimeout(timer.current);
  }, []);

  function chooseCard(index) {
    if (locked || matched.has(index) || open.includes(index)) return;

    const nextOpen = [...open, index];
    setOpen(nextOpen);
    if (nextOpen.length < 2) return;

    setLocked(true);
    const isMatch = deck[nextOpen[0]] === deck[nextOpen[1]];

    if (isMatch) {
      setStatus('Match found! +80 points');
    } else {
      setStatus('Not a match — try to remember them');
    }

    onAnswer({ correct: isMatch, points: 80 });

    // Leave the cards visible briefly so the player can see the pair or mismatch.
    timer.current = window.setTimeout(() => {
      const nextMatched = new Set(matched);

      if (isMatch) {
        nextOpen.forEach(cardIndex => nextMatched.add(cardIndex));
      }

      setMatched(nextMatched);
      setOpen([]);
      setLocked(false);

      if (nextMatched.size === deck.length) {
        // Add a completion bonus after the points earned for each pair.
        onAddPoints(80);
        timer.current = window.setTimeout(onFinish, 350);
      }
    }, 850);
  }

  const columnCount = pairCount === 18 ? 6 : 4;

  return (
    <div className="puzzle memory-board">
      <div className="board-heading">
        <b>Find the matching faces</b>
        <span>{config.theme} · {config.difficulty}</span>
      </div>

      <div className="memory-grid" style={{ '--cols': columnCount }}>
        {deck.map((pairId, index) => {
          const item = items[pairId];
          const isOpen = open.includes(index);
          const isMatched = matched.has(index);

          return (
            <MemoryCard
              key={index}
              index={index}
              item={item}
              tone={cardTones[index]}
              isOpen={isOpen}
              isMatched={isMatched}
              theme={config.theme}
              onChoose={chooseCard}
            />
          );
        })}
      </div>

      <div className="board-status" role="status" aria-live="polite">
        {status}
      </div>
    </div>
  );
}
