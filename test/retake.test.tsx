import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Quiz from '../src/lib';
import { quiz, singleQuiz } from './fixtures';

const finish = () => fireEvent.click(screen.getByRole('button', { name: /^(Next|Submit quiz)$/ }));
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

it('retakes with fresh answers, scores and filters, and completes once per attempt', () => {
  const onComplete = vi.fn();
  const onQuestionSubmit = vi.fn();
  render(<Quiz quiz={{ ...singleQuiz, appLocale: { retakeQuizBtn: 'Try again' } }}
    allowRetake enableProgressBar onComplete={onComplete} onQuestionSubmit={onQuestionSubmit} />);
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Start Quiz' }));
  fireEvent.click(screen.getByRole('button', { name: 'A' }));
  finish();
  fireEvent.click(screen.getByRole('button', { name: 'All' }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'Incorrect' }));
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  const start = screen.getByRole('button', { name: 'Start Quiz' });
  expect(document.activeElement).toBe(start);
  expect(onComplete).toHaveBeenCalledTimes(1);
  fireEvent.click(start);
  expect(screen.getByRole('progressbar').getAttribute('value')).toBe('0');
  expect(screen.getByRole('button', { name: 'A' }).getAttribute('aria-pressed')).toBe('false');
  expect((screen.getByRole('button', { name: 'B' }) as HTMLButtonElement).disabled).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'B' }));
  finish();
  expect(screen.getByText('You scored 5 out of 5.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'All' })).toBeTruthy();
  expect(onComplete).toHaveBeenCalledTimes(2);
  expect(onQuestionSubmit).toHaveBeenCalledTimes(2);
});

it('resets elapsed time and question deadlines after expiry with immediate start', () => {
  vi.useFakeTimers();
  const onComplete = vi.fn();
  const { container } = render(<Quiz quiz={singleQuiz} disableSynopsis allowRetake
    timer={10} questionTimer={2} onComplete={onComplete} />);
  act(() => vi.advanceTimersByTime(2000));
  expect(onComplete).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ timeTaken: 2 }));
  fireEvent.click(screen.getByRole('button', { name: 'Retake quiz' }));
  expect(screen.queryByRole('button', { name: 'Start Quiz' })).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'A' }));
  expect(container.querySelector('.quiz-timer b')?.textContent).toBe('00:00:10');
  expect(container.querySelector('.quiz-question-timer b')?.textContent).toBe('00:00:02');
  expect(onComplete).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button', { name: 'B' }));
  finish();
  expect(onComplete).toHaveBeenLastCalledWith(expect.objectContaining({ timeTaken: 0, correctPoints: 5 }));
});

it('uses the latest quiz/options and shuffles again when retaken', () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.99);
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  const view = render(<Quiz quiz={quiz} disableSynopsis allowRetake allowQuit shuffle shuffleAnswer />);
  expect(screen.getByRole('heading', { level: 3 }).textContent).toContain('Pick B');
  fireEvent.click(screen.getByRole('button', { name: 'Submit and quit' }));
  random.mockReturnValue(0);
  view.rerender(<Quiz quiz={{ ...quiz, quizTitle: 'Updated quiz' }} disableSynopsis allowRetake allowQuit
    shuffle shuffleAnswer timer={20} />);
  fireEvent.click(screen.getByRole('button', { name: 'Retake quiz' }));
  expect(screen.getByRole('heading', { level: 3 }).textContent).toContain('Pick X and Z');
  expect(view.container.querySelector('.answer-content')?.textContent).toBe('Y');
  expect(view.container.querySelector('.quiz-timer b')?.textContent).toBe('00:00:20');
  expect(view.container.querySelectorAll('[aria-pressed="true"]')).toHaveLength(0);
});

it.each([
  { allowRetake: false },
  { allowRetake: true, showDefaultResult: false },
  { allowRetake: true, showDefaultResult: false, customResultPage: () => <p>Custom result</p> },
])('keeps retake opt-in and scoped to default results: %j', (props) => {
  render(<Quiz quiz={singleQuiz} disableSynopsis {...props} />);
  fireEvent.click(screen.getByRole('button', { name: 'B' }));
  finish();
  expect(screen.queryByRole('button', { name: 'Retake quiz' })).toBeNull();
});

it('clears incomplete-question review when starting another immediate attempt', () => {
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  render(<Quiz quiz={quiz} disableSynopsis allowNavigation revealAnswerOnSubmit allowQuit allowRetake />);
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  fireEvent.click(screen.getByRole('button', { name: 'Submit quiz' }));
  expect(screen.getByRole('region', { name: 'Quiz is incomplete' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Submit and quit' }));
  fireEvent.click(screen.getByRole('button', { name: 'Retake quiz' }));
  expect(screen.queryByRole('region', { name: 'Quiz is incomplete' })).toBeNull();
  expect(screen.getByRole('heading', { level: 3 }).textContent).toContain('Pick B');
});

it('reports invalid latest data through the fallback when retaking', () => {
  const onError = vi.fn();
  const onComplete = vi.fn();
  const renderError = (errors: readonly string[]) => <p role="alert">{errors.join(' ')}</p>;
  const view = render(<Quiz quiz={singleQuiz} disableSynopsis allowRetake onComplete={onComplete}
    onError={onError} renderError={renderError} />);
  fireEvent.click(screen.getByRole('button', { name: 'B' }));
  finish();
  view.rerender(<Quiz quiz={{ ...singleQuiz, questions: [] }} disableSynopsis allowRetake
    onComplete={onComplete} onError={onError} renderError={renderError} />);
  fireEvent.click(screen.getByRole('button', { name: 'Retake quiz' }));
  expect(screen.getByRole('alert').textContent).toBe('Quiz must contain at least one question.');
  expect(onError).toHaveBeenCalledTimes(1);
  expect(onComplete).toHaveBeenCalledTimes(1);
});
