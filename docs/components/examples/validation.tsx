'use client';
import { useState } from 'react';
import Quiz, { validateQuiz } from 'react-quiz-component';
import { quiz } from './quiz';

export default function ValidationExample() {
  const [fixed, setFixed] = useState(false);
  const [reported, setReported] = useState<readonly string[]>([]);
  const source = fixed ? quiz : { ...quiz, questions: [] };
  const errors = validateQuiz(source);
  return (
    <div>
      <p>Preflight errors: {errors.length}</p>
      <Quiz key={String(fixed)} quiz={source} onError={setReported}
        renderError={(errors) => (
          <div role="alert">
            <p>The quiz could not start.</p>
            <ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul>
            <button type="button" onClick={() => { setReported([]); setFixed(true); }}>Load valid quiz</button>
          </div>
        )} />
      <p>Reported errors: {reported.length}</p>
    </div>
  );
}
