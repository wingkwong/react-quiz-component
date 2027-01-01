import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Quiz from '../src/lib';
import { quiz } from './fixtures';

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

it('localizes submission and directs users to incomplete questions without losing answers', () => {
  const alert = vi.spyOn(window, 'alert').mockImplementation(() => {});
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  const onComplete = vi.fn();
  render(<Quiz quiz={{ ...quiz, appLocale: {
    nextQuestionBtn: 'Forward', submitQuizBtn: 'Finish', submitQuizConfirm: 'Send answers?',
    quizIncomplete: 'Finish these questions', question: 'Item',
  } }} disableSynopsis allowNavigation revealAnswerOnSubmit onComplete={onComplete} />);
  fireEvent.click(screen.getByRole('button', { name: 'Forward' }));
  fireEvent.click(screen.getByRole('button', { name: 'X' }));
  fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
  expect(alert).toHaveBeenCalledWith('Finish these questions');
  const review = screen.getByRole('region');
  expect(within(review).getAllByRole('button').map((button) => button.textContent)).toEqual(['Item 1', 'Item 2']);
  fireEvent.click(within(review).getByRole('button', { name: 'Item 1' }));
  expect(document.activeElement).toBe(screen.getByRole('heading', { level: 3 }));
  fireEvent.click(screen.getByRole('button', { name: 'B' }));
  expect(within(review).queryByRole('button', { name: 'Item 1' })).toBeNull();
  fireEvent.click(within(review).getByRole('button', { name: 'Item 2' }));
  expect(screen.getByRole('button', { name: 'X' }).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: 'Z' }));
  expect(screen.queryByRole('region')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
  expect(confirm).toHaveBeenCalledWith('Send answers?');
  expect(onComplete).not.toHaveBeenCalled();
  confirm.mockReturnValue(true);
  fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
  expect(onComplete).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ correctPoints: 15 }));
});

it('includes unfinished retries and excessive selections in the review list', () => {
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  const { rerender } = render(<Quiz quiz={quiz} disableSynopsis allowNavigation continueTillCorrect />);
  fireEvent.click(screen.getByRole('button', { name: 'A' }));
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  fireEvent.click(screen.getByRole('button', { name: 'Submit quiz' }));
  expect(within(screen.getByRole('region')).getByRole('button', { name: 'Question 1' })).toBeTruthy();
  rerender(<Quiz key="deferred" quiz={quiz} disableSynopsis allowNavigation revealAnswerOnSubmit />);
  fireEvent.click(screen.getByRole('button', { name: 'B' }));
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  for (const name of ['X', 'Y', 'Z']) fireEvent.click(screen.getByRole('button', { name }));
  fireEvent.click(screen.getByRole('button', { name: 'Submit quiz' }));
  const review = screen.getByRole('region');
  expect(within(review).getAllByRole('button')).toHaveLength(1);
  expect(within(review).getByRole('button', { name: 'Question 2' })).toBeTruthy();
});

it('excludes timed-out questions from the review list', () => {
  vi.useFakeTimers();
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  render(<Quiz quiz={quiz} disableSynopsis allowNavigation questionTimer={2} />);
  act(() => vi.advanceTimersByTime(2000));
  fireEvent.click(screen.getByRole('button', { name: 'Submit quiz' }));
  expect(within(screen.getByRole('region')).queryByRole('button', { name: 'Question 1' })).toBeNull();
  expect(within(screen.getByRole('region')).getByRole('button', { name: 'Question 2' })).toBeTruthy();
});
