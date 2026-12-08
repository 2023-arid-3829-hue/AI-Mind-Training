import React, { useEffect, useMemo, useRef, useState } from 'react';
import { shuffle } from '../../lib/gameStorage.js';

const WORD_BANK = [
  'CAT', 'DOG', 'SUN', 'MAP', 'BEE', 'FOX', 'OWL', 'ANT',
  'CUP', 'PEN', 'BUS', 'CAR', 'HAT', 'BAG', 'BOX', 'KEY',
  'FISH', 'BIRD', 'MOON', 'STAR', 'TREE', 'BOOK', 'CAKE', 'MILK',
  'TIGER', 'ZEBRA', 'HORSE', 'MOUSE', 'PLANT', 'CLOUD', 'RIVER', 'SMILE',
  'BREAD', 'JUICE', 'LEMON', 'PEACH', 'GRAPE', 'SNAKE', 'SHEEP', 'TRAIN',
];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const WORDS_PER_PUZZLE = 8;

function chooseWords(size) {
  const longestWord = size === 6 ? 4 : 6;
  const wordsForThisSize = WORD_BANK.filter(word => word.length <= longestWord);

  return shuffle(wordsForThisSize).slice(0, WORDS_PER_PUZZLE);
}

function makeGrid(size, words) {
  const cells = Array(size * size).fill('');
  const directions = size === 6
    ? [[0, 1], [1, 0]]
    : [[0, 1], [1, 0], [1, 1]];
  const wordsToPlace = shuffle(words);

  // Shuffle the word order too, so overlapping positions vary between puzzles.
  for (const word of wordsToPlace) {
    placeWordInGrid(cells, word, size, directions);
  }

  return cells.map(letter => letter || chooseRandomLetter());
}

function placeWordInGrid(cells, word, size, directions) {
  let placed = false;
  let attempts = 0;

  // Try random positions until the word fits or we have tried 1,000 times.
  while (!placed && attempts < 1000) {
    attempts += 1;
    const direction = directions[Math.floor(Math.random() * directions.length)];
    const row = Math.floor(Math.random() * size);
    const column = Math.floor(Math.random() * size);
    const positions = getWordPositions(word, row, column, direction);

    if (positionsFit(cells, positions, size)) {
      putWordInGrid(cells, positions, size);
      placed = true;
    }
  }
}

function getWordPositions(word, startRow, startColumn, direction) {
  const [rowStep, columnStep] = direction;

  return [...word].map((letter, letterIndex) => ({
    letter,
    row: startRow + rowStep * letterIndex,
    column: startColumn + columnStep * letterIndex,
  }));
}

function positionsFit(cells, positions, size) {
  return positions.every(({ letter, row, column }) => {
    const insideGrid = row < size && column < size;
    if (!insideGrid) return false;

    const currentLetter = cells[row * size + column];
    return currentLetter === '' || currentLetter === letter;
  });
}

function putWordInGrid(cells, positions, size) {
  positions.forEach(({ letter, row, column }) => {
    cells[row * size + column] = letter;
  });
}

function chooseRandomLetter() {
  const index = Math.floor(Math.random() * ALPHABET.length);
  return ALPHABET[index];
}

function getPath(first, last, size) {
  // A valid selection must be one straight horizontal, vertical, or diagonal line.
  const start = getCellPosition(first, size);
  const end = getCellPosition(last, size);
  const rowDistance = end.row - start.row;
  const columnDistance = end.column - start.column;
  const isDiagonal = rowDistance !== 0 && columnDistance !== 0;
  const isStraightDiagonal = Math.abs(rowDistance) === Math.abs(columnDistance);

  if (isDiagonal && (size === 6 || !isStraightDiagonal)) {
    return [];
  }

  return createCellPath(start, end, size);
}

function getCellPosition(index, size) {
  return {
    row: Math.floor(index / size),
    column: index % size,
  };
}

function createCellPath(start, end, size) {
  const rowDistance = end.row - start.row;
  const columnDistance = end.column - start.column;
  const stepCount = Math.max(Math.abs(rowDistance), Math.abs(columnDistance));
  const rowDirection = Math.sign(rowDistance);
  const columnDirection = Math.sign(columnDistance);
  const path = [];

  for (let step = 0; step <= stepCount; step += 1) {
    const row = start.row + rowDirection * step;
    const column = start.column + columnDirection * step;
    path.push(row * size + column);
  }

  return path;
}

export default function WordHuntBoard({ config, paused, onAnswer, onFinish }) {
  const size = config.difficulty === 'hard' ? 8 : 6;
  const words = useMemo(() => chooseWords(size), [size]);
  const cells = useMemo(() => makeGrid(size, words), [size, words]);
  const [found, setFound] = useState(() => new Set());
  const [foundCells, setFoundCells] = useState({});
  const [selection, setSelection] = useState([]);
  const [status, setStatus] = useState('');
  const start = useRef(null);
  const pathRef = useRef([]);
  const drag = useRef(false);
  const keyboardStart = useRef(null);
  const finishTimer = useRef(null);
  useEffect(() => {
    return () => window.clearTimeout(finishTimer.current);
  }, []);

  const preview = (first, last) => {
    const path = getPath(first, last, size);
    pathRef.current = path;
    setSelection(path);
  };

  const clear = () => {
    pathRef.current = [];
    setSelection([]);
    start.current = null;
  };

  const commit = () => {
    // Words can be selected forwards or backwards.
    const path = pathRef.current;
    const value = path.map(index => cells[index]).join('');
    const reversed = [...value].reverse().join('');
    const match = words.find(word => word === value || word === reversed);
    if (match && !found.has(match)) {
      const nextFound = new Set(found).add(match);
      const tone = (nextFound.size - 1) % 4;
      setFound(nextFound);
      setFoundCells(current => {
        const next = { ...current };
        path.forEach(index => { next[index] = tone; });
        return next;
      });
      setStatus(`${match} found`);
      onAnswer({ correct: true, points: 100 });
      if (nextFound.size === words.length) {
        finishTimer.current = window.setTimeout(onFinish, 400);
      }
    }
    clear();
  };

  function onPointerDown(event) {
    const selectedCell = event.target.closest('.letter');
    if (paused || !selectedCell) return;

    event.preventDefault();
    keyboardStart.current = null;
    start.current = Number(selectedCell.dataset.cell);
    drag.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    preview(start.current, start.current);
  }

  function onPointerMove(event) {
    if (!drag.current || start.current === null) return;

    const hoveredCell = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest('.letter');
    if (!hoveredCell) return;

    preview(start.current, Number(hoveredCell.dataset.cell));
  }

  function onPointerUp() {
    if (!drag.current) return;
    drag.current = false;
    if (paused) {
      clear();
      return;
    }

    commit();
  }

  function onKeyboardClick(event) {
    const selectedCell = event.target.closest('.letter');
    if (event.detail !== 0 || paused || !selectedCell) return;

    const index = Number(selectedCell.dataset.cell);
    if (keyboardStart.current === null) {
      keyboardStart.current = index;
      start.current = index;
      preview(index, index);
      setStatus('First letter selected. Select the last letter.');
    } else {
      start.current = keyboardStart.current;
      preview(keyboardStart.current, index);
      commit();
      keyboardStart.current = null;
    }
  }

  return (
    <div className="puzzle word-board">
      <div className="board-heading">
        <b>Find these words</b>
      <span>{words.length - found.size} TO GO</span>
      </div>

      <div className="targets">
        {words.map(word => (
          <span
            key={word}
            className={found.has(word) ? 'done' : ''}
            data-word={word}
          >
            {word}
          </span>
        ))}
      </div>

      <div
        className="word-grid"
        style={{ '--cols': size }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = false;
          clear();
        }}
        onClick={onKeyboardClick}
      >
        {cells.map((letter, index) => {
          const isSelected = selection.includes(index);
          const foundTone = foundCells[index];
          const isFound = foundTone !== undefined;
          const row = Math.floor(index / size) + 1;
          const column = (index % size) + 1;
          let cellClass = 'letter';

          if (isSelected) {
            cellClass += ' selecting';
          }

          if (isFound) {
            cellClass += ` found found-${foundTone}`;
          }

          return (
            <button
              key={index}
              className={cellClass}
              type="button"
              data-cell={index}
              aria-label={`${letter}, row ${row}, column ${column}`}
            >
              {letter}
            </button>
          );
        })}
      </div>

      <div className="sr-only" aria-live="polite">
        {status}
      </div>
    </div>
  );
}
