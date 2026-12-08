import React, { useEffect, useRef, useState } from 'react';

const COLORS = {
  BLUE: '#28d7ff',
  RED: '#ff4f86',
  GREEN: '#19cd5b',
  YELLOW: '#ffb500',
};

function chooseRandom(items) {
  const randomIndex = Math.floor(Math.random() * items.length);
  return items[randomIndex];
}

function createQuestion(difficulty) {
  const colorNames = Object.keys(COLORS);
  const optionCount = difficulty === 'hard' ? 4 : 3;
  const options = colorNames.slice(0, optionCount);
  const word = chooseRandom(options);
  const possibleInkColors = options.filter(color => color !== word);

  return { word, answer: chooseRandom(possibleInkColors), options };
}

export default function StroopBoard({ config, onAnswer, onFinish }) {
  const [question, setQuestion] = useState(() => createQuestion(config.difficulty));
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const questionStartedAt = useRef(performance.now());
  const nextQuestionTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(nextQuestionTimer.current), []);

  function chooseColor(color, index) {
    if (selectedIndex !== null) return;

    const isCorrect = color === question.answer;
    setSelectedIndex(index);
    setFeedback({
      isCorrect,
      text: isCorrect ? 'Great focus!' : `The ink color was ${question.answer}`,
    });

    const reaction = (performance.now() - questionStartedAt.current) / 1000;
    const result = onAnswer({
      correct: isCorrect,
      reaction,
      combo: true,
      points: streak => (streak >= 5 ? 40 : 20),
    });

    nextQuestionTimer.current = window.setTimeout(() => {
      const isLastClassicQuestion =
        config.mode === 'classic' && result.attempts >= 20;

      if (isLastClassicQuestion) {
        onFinish();
        return;
      }

      setQuestion(createQuestion(config.difficulty));
      setSelectedIndex(null);
      setFeedback(null);
      questionStartedAt.current = performance.now();
    }, 1600);
  }

  return (
    <>
      <div className="question">
        <p>✦ CLICK THE INK COLOR</p>
        <h2 style={{ color: COLORS[question.answer] }}>{question.word}</h2>
        <div
          className={`feedback ${feedback ? (feedback.isCorrect ? 'success show' : 'error show') : ''}`}
          role="status"
          aria-live="polite"
        >
          {feedback?.text ?? '\u00a0'}
        </div>
      </div>

      <div className="answers">
        {question.options.map((color, index) => {
          const isSelected = selectedIndex === index;
          const isAnswer = color === question.answer;
          let className = `answer ${color.toLowerCase()}`;

          if (selectedIndex !== null && isAnswer) className += ' correct';
          if (isSelected && !isAnswer) className += ' wrong';

          return (
            <button
              key={color}
              type="button"
              disabled={selectedIndex !== null}
              className={className}
              onClick={() => chooseColor(color, index)}
            >
              {color}
            </button>
          );
        })}
      </div>
    </>
  );
}
