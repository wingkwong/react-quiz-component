'use client';
import { useState, type CSSProperties } from 'react';
import Quiz, { type Quiz as QuizData } from 'react-quiz-component';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const quiz: QuizData = {
  quizTitle: 'Shapes in pictures',
  quizSynopsis: 'Try a question image followed by image answer choices.',
  questions: [
    {
      question: 'Which shape is shown above the answers?',
      questionType: 'text',
      questionPic: `${basePath}/images/square.svg`,
      questionPicAlt: 'A purple square',
      answerSelectionType: 'single',
      answers: ['Circle', 'Square'],
      correctAnswer: '2',
      point: 10,
      explanation: 'The picture shows a square with four equal sides.',
    },
    {
      question: 'Which picture shows a circle?',
      questionType: 'photo',
      answerSelectionType: 'single',
      answers: [`${basePath}/images/circle.svg`, `${basePath}/images/square.svg`],
      answerAltTexts: ['Blue circle', 'Purple square'],
      correctAnswer: '1',
      point: 10,
      explanation: 'The blue shape is a circle.',
    },
  ],
};

export default function PhotosExample() {
  const [fit, setFit] = useState('contain');
  const imageStyle = {
    '--quiz-question-image-width': '320px',
    '--quiz-question-image-height': '160px',
    '--quiz-question-image-max-width': '100%',
    '--quiz-question-image-fit': fit,
  } as CSSProperties;
  return (
    <div style={imageStyle}>
      <label>Question image fit{' '}
        <select value={fit} onChange={(event) => setFit(event.target.value)}>
          <option value="contain">Contain</option>
          <option value="cover">Cover</option>
        </select>
      </label>
      <Quiz quiz={quiz} showInstantFeedback />
    </div>
  );
}
