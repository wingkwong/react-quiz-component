import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Core from './core';
import { useQuiz } from './engine';
import { validateProgressBarColor } from './engine/prepare';
import type { QuizProps } from './types';

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function Quiz(props: QuizProps) {
  const { onError, renderError } = props;
  // Random orders differ between server and client. Keep their initial markup
  // identical when skipping the landing screen, then reveal the prepared quiz.
  const [waitForHydration] = useState(
    () => !!(props.disableSynopsis && (props.shuffle || props.shuffleAnswer)),
  );
  const hydrated = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  // Keep hook/provider imports free of default UI styles. Bundlers load this chunk on mount.
  useEffect(() => { void import('./styles.css'); }, []);
  const controller = useQuiz({
    quiz: props.quiz,
    shuffle: props.shuffle,
    shuffleAnswer: props.shuffleAnswer,
    continueTillCorrect: props.continueTillCorrect,
    revealAnswerOnSubmit: props.revealAnswerOnSubmit,
    showCorrectAnswer: props.showCorrectAnswer,
    allowNavigation: props.allowNavigation,
    timer: props.timer,
    questionTimer: props.questionTimer,
    allowPauseTimer: props.allowPauseTimer,
    onComplete: props.onComplete,
    onQuestionSubmit: props.onQuestionSubmit,
    autoStart: props.disableSynopsis,
  });
  const { state, actions } = controller;
  const { quiz, appLocale, questions } = state;
  const errors = useMemo(() => [...state.errors, ...validateProgressBarColor(quiz.progressBarColor)],
    [state.errors, quiz.progressBarColor]);
  const reportedErrors = useRef<readonly string[] | null>(null);
  useEffect(() => {
    if (errors.length && onError && reportedErrors.current !== errors) {
      reportedErrors.current = errors;
      onError([...errors]);
    }
  }, [errors, onError]);
  if (errors.length) return renderError?.([...errors]) ?? null;
  if (waitForHydration && !hydrated) return null;

  return (
    <div className="react-quiz-container">
      {state.status === 'idle' ? (
        <div className="quiz-introduction">
          <h2>{quiz.quizTitle}</h2>
          <div className="quiz-question-count">{appLocale.landingHeaderText.replace('<questionLength>', String(questions.length))}</div>
          {quiz.quizSynopsis && <div className="quiz-synopsis">{quiz.quizSynopsis}</div>}
          <div className="start-quiz-wrapper">
            <button type="button" onClick={actions.start} className="start-quiz-btn btn">
              {appLocale.startQuizBtn}
            </button>
          </div>
        </div>
      ) : <Core {...props} controller={controller} />}
    </div>
  );
}

export default Quiz;
