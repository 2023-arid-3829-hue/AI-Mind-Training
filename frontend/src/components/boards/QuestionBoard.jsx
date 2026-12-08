import React, { useEffect, useRef, useState } from 'react';
import { shuffle } from '../../lib/gameStorage.js';

const COLOR_CODES = {
  BLUE: '#28d7ff',
  RED: '#ff4f86',
  GREEN: '#19cd5b',
  YELLOW: '#ffb500',
};

const EASY_OPERATORS = ['+', '−'];
const HARD_OPERATORS = ['+', '−', '×', '÷'];
const WRONG_ANSWER_OFFSETS = [-20, -10, -5, -2, 2, 5, 10, 20];
const SMALL_ANSWER_OFFSETS = [-3, -2, -1, 1, 2, 3, 4, 5];

function chooseRandom(items) {
  const randomIndex = Math.floor(Math.random() * items.length);
  return items[randomIndex];
}

function createStroopQuestion(difficulty) {
  const colorNames = Object.keys(COLOR_CODES);
  const optionCount = difficulty === 'hard' ? 4 : 3;
  const options = colorNames.slice(0, optionCount);
  const prompt = chooseRandom(options);
  const possibleInkColors = options.filter(color => color !== prompt);

  return {
    // Keep the word and ink color different so every question is a real challenge.
    prompt,
    answer: chooseRandom(possibleInkColors),
    options,
  };
}

function createMathQuestion(difficulty) {
  // Mix direct-answer and missing-number questions for variety.
  const shouldFillInMissingNumber = Math.random() < 0.5;

  if (shouldFillInMissingNumber) {
    return createMissingNumberQuestion(difficulty);
  }

  return createRegularMathQuestion(difficulty);
}

function createRegularMathQuestion(difficulty) {
  const operators = difficulty === 'hard' ? HARD_OPERATORS : EASY_OPERATORS;
  const operator = chooseRandom(operators);
  let firstNumber = randomNumberBetween(10, 89);
  let secondNumber = randomNumberBetween(10, 49);

  if (operator === '−' && firstNumber < secondNumber) {
    [firstNumber, secondNumber] = [secondNumber, firstNumber];
  }

  if (operator === '×') {
    firstNumber = randomNumberBetween(10, 29);
    secondNumber = randomNumberBetween(2, 12);
  }

  if (operator === '÷') {
    secondNumber = randomNumberBetween(2, 12);
    firstNumber = secondNumber * randomNumberBetween(2, 19);
  }

  const answer = calculateAnswer(firstNumber, secondNumber, operator);
  const options = createMathOptions(answer);

  return {
    prompt: `${firstNumber} ${operator} ${secondNumber} = ?`,
    answer,
    options,
  };
}

function createMissingNumberQuestion(difficulty) {
  const operators = difficulty === 'hard' ? HARD_OPERATORS : EASY_OPERATORS;
  const operator = chooseRandom(operators);
  const missingSide = chooseRandom(['left', 'right']);

  if (operator === '+') {
    return createMissingAddition(missingSide, difficulty);
  }

  if (operator === '−') {
    return createMissingSubtraction(missingSide, difficulty);
  }

  if (operator === '×') {
    return createMissingMultiplication(missingSide);
  }

  return createMissingDivision(missingSide);
}

function createMissingAddition(missingSide, difficulty) {
  const minimum = difficulty === 'hard' ? 20 : 10;
  const maximum = difficulty === 'hard' ? 80 : 50;
  const missingNumber = randomNumberBetween(minimum, maximum);
  const knownNumber = randomNumberBetween(minimum, maximum);
  const result = missingNumber + knownNumber;
  let firstNumber;
  let secondNumber;

  if (missingSide === 'left') {
    firstNumber = '?';
    secondNumber = knownNumber;
  } else {
    firstNumber = knownNumber;
    secondNumber = '?';
  }

  return makeMissingNumberQuestion(firstNumber, '+', secondNumber, result, missingNumber);
}

function createMissingSubtraction(missingSide, difficulty) {
  const minimum = difficulty === 'hard' ? 20 : 10;
  const maximum = difficulty === 'hard' ? 80 : 50;
  let firstNumber;
  let secondNumber;
  let result;
  let missingNumber;

  if (missingSide === 'left') {
    secondNumber = randomNumberBetween(minimum, maximum);
    result = randomNumberBetween(minimum, maximum);
    missingNumber = secondNumber + result;
    firstNumber = '?';
  } else {
    firstNumber = randomNumberBetween(minimum * 2, maximum * 2);
    missingNumber = randomNumberBetween(minimum, firstNumber);
    result = firstNumber - missingNumber;
    secondNumber = '?';
  }

  return makeMissingNumberQuestion(firstNumber, '−', secondNumber, result, missingNumber);
}

function createMissingMultiplication(missingSide) {
  const missingNumber = randomNumberBetween(5, 15);
  const knownNumber = randomNumberBetween(5, 15);
  const result = missingNumber * knownNumber;
  let firstNumber;
  let secondNumber;

  if (missingSide === 'left') {
    firstNumber = '?';
    secondNumber = knownNumber;
  } else {
    firstNumber = knownNumber;
    secondNumber = '?';
  }

  return makeMissingNumberQuestion(firstNumber, '×', secondNumber, result, missingNumber);
}

function createMissingDivision(missingSide) {
  let firstNumber;
  let secondNumber;
  let result;
  let missingNumber;

  if (missingSide === 'left') {
    secondNumber = randomNumberBetween(3, 15);
    result = randomNumberBetween(3, 15);
    missingNumber = secondNumber * result;
    firstNumber = '?';
  } else {
    result = randomNumberBetween(3, 15);
    missingNumber = randomNumberBetween(3, 15);
    firstNumber = result * missingNumber;
    secondNumber = '?';
  }

  return makeMissingNumberQuestion(firstNumber, '÷', secondNumber, result, missingNumber);
}

function makeMissingNumberQuestion(firstNumber, operator, secondNumber, result, answer) {
  return {
    prompt: `${firstNumber} ${operator} ${secondNumber} = ${result}`,
    answer,
    options: createMathOptions(answer),
  };
}

function calculateAnswer(firstNumber, secondNumber, operator) {
  if (operator === '+') return firstNumber + secondNumber;
  if (operator === '−') return firstNumber - secondNumber;
  if (operator === '×') return firstNumber * secondNumber;
  return firstNumber / secondNumber;
}

function randomNumberBetween(minimum, maximum) {
  return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
}

function createMathOptions(correctAnswer) {
  const options = new Set([correctAnswer]);
  const offsets = correctAnswer <= 10
    ? SMALL_ANSWER_OFFSETS
    : WRONG_ANSWER_OFFSETS;

  // A Set prevents duplicate buttons if the same wrong answer is picked twice.
  while (options.size < 4) {
    const offset = chooseRandom(offsets);
    const wrongAnswer = Math.max(0, correctAnswer + offset);
    options.add(wrongAnswer);
  }

  return shuffle([...options]);
}

function createQuestion(game, difficulty) {
  if (game === 'stroop') {
    return createStroopQuestion(difficulty);
  }

  return createMathQuestion(difficulty);
}

function getFeedback(game, correct, answer) {
  if (correct) {
    return game === 'stroop' ? 'Great focus!' : 'Correct!';
  }

  if (game === 'stroop') {
    return `The ink color was ${answer}`;
  }

  return `Not quite. Correct answer: ${answer}`;
}

function getOptionClass(game, option, selected, answer, index) {
  const classes = ['answer'];

  if (game === 'stroop') {
    classes.push(String(option).toLowerCase());
  }

  if (selected !== null && option === answer) {
    classes.push('correct');
  }

  if (selected === index && option !== answer) {
    classes.push('wrong');
  }

  return classes.join(' ');
}

export default function QuestionBoard({ game, config, onAnswer, onFinish }) {
  const [question, setQuestion] = useState(() => createQuestion(game, config.difficulty));
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const questionStarted = useRef(performance.now());
  const timeout = useRef(null);
  useEffect(() => () => window.clearTimeout(timeout.current), []);

  function answerQuestion(option, index) {
    if (selected !== null) return;

    const correct = option === question.answer;
    setSelected(index);

    setFeedback({
      correct,
      text: getFeedback(game, correct, question.answer),
    });

    // The shared game screen updates score and streak, then returns the attempt count.
    const reactionTime = (performance.now() - questionStarted.current) / 1000;
    const result = onAnswer({
      correct,
      reaction: reactionTime,
      combo: true,
      points: streak => (streak >= 5 ? 40 : 20),
    });

    timeout.current = window.setTimeout(() => {
      const isLastClassicStroopQuestion =
        game === 'stroop' &&
        config.mode === 'classic' &&
        result.attempts >= 20;

      if (isLastClassicStroopQuestion) {
        onFinish();
        return;
      }

      setQuestion(createQuestion(game, config.difficulty));
      setSelected(null);
      setFeedback(null);
      questionStarted.current = performance.now();
    }, game === 'stroop' ? 1600 : 650);
  }

  const isStroop = game === 'stroop';

  return (
    <>
      <div className="question">
        <p>{isStroop ? '✦ CLICK THE INK COLOR' : 'QUICK MATH · SOLVE THE EQUATION'}</p>
        <h2 style={isStroop ? { color: COLOR_CODES[question.answer] } : undefined}>
          {question.prompt}
        </h2>
        <div
          className={`feedback ${feedback ? (feedback.correct ? 'success show' : 'error show') : ''}`}
          role="status"
          aria-live="polite"
        >
          {feedback?.text ?? '\u00a0'}
        </div>
      </div>
      <div className="answers">
        {question.options.map((option, index) => {
          const className = getOptionClass(
            game,
            option,
            selected,
            question.answer,
            index,
          );

          return (
            <button
              key={`${String(option)}-${index}`}
              type="button"
              disabled={selected !== null}
              className={className}
              onClick={() => answerQuestion(option, index)}
            >
              {option}
            </button>
          );
        })}
      </div>
    </>
  );
}
