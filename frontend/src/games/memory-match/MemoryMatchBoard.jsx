import React, { useEffect, useMemo, useRef, useState } from 'react';
import { shuffle } from '../../lib/gameStorage.js';

const ANIMALS = [
  { name: 'Lion', image: 'lion' },
  { name: 'Bear', image: 'bear' },
  { name: 'Fox', image: 'fox' },
  { name: 'Cat', image: 'cat' },
  { name: 'Dog', image: 'dog' },
  { name: 'Owl', image: 'owl' },
  { name: 'Panda', image: 'panda' },
  { name: 'Tiger', image: 'tiger' },
  { name: 'Wolf', image: 'wolf' },
  { name: 'Deer', image: 'deer' },
  { name: 'Horse', image: 'horse' },
  { name: 'Rabbit', image: 'rabbit' },
  { name: 'Koala', image: 'koala' },
  { name: 'Otter', image: 'otter' },
  { name: 'Zebra', image: 'zebra' },
  { name: 'Elephant', image: 'elephant' },
  { name: 'Seal', image: 'seal' },
  { name: 'Mouse', image: 'mouse' },
];
const FRUIT = ['🍎','🍏','🍊','🍋','🍌','🍉','🍇','🍓','🍒','🍑','🍍','🥝','🥭','🫐','🍈','🥥','🍐','🍅'];
// Each shape has its own name, drawing type, and color to make matches easy to recognize.
const SHAPES = [
  { name: 'Circle', type: 'circle', color: '#5b6ee1' },
  { name: 'Square', type: 'square', color: '#e36a78' },
  { name: 'Triangle', type: 'triangle', color: '#25a88f' },
  { name: 'Diamond', type: 'diamond', color: '#e59b32' },
  { name: 'Star', type: 'star', color: '#8a5bd6' },
  { name: 'Oval', type: 'oval', color: '#2c9ed1' },
  { name: 'Rectangle', type: 'rectangle', color: '#db648e' },
  { name: 'Pentagon', type: 'pentagon', color: '#61a44e' },
  { name: 'Hexagon', type: 'hexagon', color: '#c87932' },
  { name: 'Octagon', type: 'octagon', color: '#7862c7' },
  { name: 'Trapezoid', type: 'trapezoid', color: '#2e9b8c' },
  { name: 'Parallelogram', type: 'parallelogram', color: '#d65352' },
  { name: 'Ring', type: 'ring', color: '#4c83c3' },
  { name: 'Crescent', type: 'crescent', color: '#d69a28' },
  { name: 'Cross', type: 'cross', color: '#9b5db5' },
  { name: 'Chevron', type: 'chevron', color: '#5d9a54' },
  { name: 'Teardrop', type: 'teardrop', color: '#308fbb' },
  { name: 'Semicircle', type: 'semicircle', color: '#d4664f' },
];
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

  return SHAPES;
}

function ShapeArtwork({ shape }) {
  const sharedProps = {
    fill: shape.color,
    stroke: shape.color,
    strokeWidth: 5,
    strokeLinejoin: 'round',
  };

  let drawing;

  switch (shape.type) {
    case 'circle':
      drawing = <circle cx="50" cy="50" r="31" {...sharedProps} />;
      break;
    case 'square':
      drawing = <rect x="20" y="20" width="60" height="60" rx="8" {...sharedProps} />;
      break;
    case 'triangle':
      drawing = <polygon points="50,17 84,79 16,79" {...sharedProps} />;
      break;
    case 'diamond':
      drawing = <polygon points="50,14 84,50 50,86 16,50" {...sharedProps} />;
      break;
    case 'star':
      drawing = <polygon points="50,13 59,39 87,40 65,57 73,84 50,68 27,84 35,57 13,40 41,39" {...sharedProps} />;
      break;
    case 'oval':
      drawing = <ellipse cx="50" cy="50" rx="38" ry="25" {...sharedProps} />;
      break;
    case 'rectangle':
      drawing = <rect x="15" y="31" width="70" height="38" rx="7" {...sharedProps} />;
      break;
    case 'pentagon':
      drawing = <polygon points="50,14 84,39 71,80 29,80 16,39" {...sharedProps} />;
      break;
    case 'hexagon':
      drawing = <polygon points="29,17 71,17 88,50 71,83 29,83 12,50" {...sharedProps} />;
      break;
    case 'octagon':
      drawing = <polygon points="34,14 66,14 86,34 86,66 66,86 34,86 14,66 14,34" {...sharedProps} />;
      break;
    case 'trapezoid':
      drawing = <polygon points="31,20 69,20 88,79 12,79" {...sharedProps} />;
      break;
    case 'parallelogram':
      drawing = <polygon points="31,20 87,20 69,80 13,80" {...sharedProps} />;
      break;
    case 'ring':
      drawing = <circle cx="50" cy="50" r="30" fill="none" stroke={shape.color} strokeWidth="13" />;
      break;
    case 'crescent':
      drawing = <path d="M68 17a36 36 0 1 0 0 66 30 30 0 0 1 0-66Z" {...sharedProps} />;
      break;
    case 'cross':
      drawing = <path d="M38 15h24v23h23v24H62v23H38V62H15V38h23Z" {...sharedProps} />;
      break;
    case 'chevron':
      drawing = <polygon points="15,20 36,20 62,50 36,80 15,80 41,50" {...sharedProps} />;
      break;
    case 'teardrop':
      drawing = <path d="M50 12C40 30 20 47 20 63a30 30 0 0 0 60 0C80 47 60 30 50 12Z" {...sharedProps} />;
      break;
    default:
      drawing = <path d="M16 50a34 34 0 0 1 68 0Z" {...sharedProps} />;
  }

  return (
    <svg className="memory-shape-icon" viewBox="0 0 100 100" aria-hidden="true">
      {drawing}
    </svg>
  );
}

function MemoryCard({ index, item, tone, isOpen, isMatched, isMismatch, theme, onChoose }) {
  let className = `memory-card tone-${tone}`;

  if (isOpen || isMatched) {
    className += ' flipped';
  }

  if (isMatched) {
    className += ' matched';
  }
  if (isMismatch) {
    className += ' mismatch';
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
      <span className="memory-card-inner">
        <span className="back" aria-hidden="true">
        <span className="memory-back-mark">✦</span>
          <small>FLIP</small>
        </span>
        <span className="face" aria-hidden="true">
          {theme === 'animals' ? (
            <img
              className="memory-animal-image"
              src={`/assets/games/memory-match/animals/${item.image}.jpg`}
              alt=""
              loading="lazy"
            />
          ) : theme === 'shapes' ? (
            <ShapeArtwork shape={item} />
          ) : (
            <span className="face-icon">{item.icon}</span>
          )}
          {(theme === 'animals' || theme === 'shapes') && <small>{item.name}</small>}
        </span>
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
  const [mismatched, setMismatched] = useState([]);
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

    setMismatched(isMatch ? [] : nextOpen);
    onAnswer({ correct: isMatch, points: 80 });

    // Leave the cards visible briefly so the player can see the pair or mismatch.
    timer.current = window.setTimeout(() => {
      const nextMatched = new Set(matched);

      if (isMatch) {
        nextOpen.forEach(cardIndex => nextMatched.add(cardIndex));
      }

      setMatched(nextMatched);
      setOpen([]);
      setMismatched([]);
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
              isMismatch={mismatched.includes(index)}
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
