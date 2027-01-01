'use client';
import Quiz from 'react-quiz-component';
import { quiz } from './quiz';

export default function ReviewBeforeSubmittingExample() {
  const localizedQuiz = { ...quiz, appLocale: {
    submitQuizBtn: 'Submit quiz',
    submitQuizConfirm: 'Ready to submit your answers?',
    quizIncomplete: 'Please finish the highlighted questions.',
  } };
  return <Quiz quiz={localizedQuiz} revealAnswerOnSubmit allowNavigation />;
}
