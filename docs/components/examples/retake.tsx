'use client';
import { useState } from 'react';
import Quiz from 'react-quiz-component';
import { quiz } from './quiz';

const practiceQuiz = { ...quiz, appLocale: { retakeQuizBtn: 'Practice again' } };

export default function RetakeExample() {
  const [completed, setCompleted] = useState(0);
  return (
    <div>
      <p>Completed attempts: {completed}</p>
      <Quiz quiz={practiceQuiz} allowRetake shuffle shuffleAnswer enableProgressBar
        onComplete={() => setCompleted((count) => count + 1)} />
    </div>
  );
}
