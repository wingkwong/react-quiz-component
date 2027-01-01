import React, { StrictMode } from 'react';
import { render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Quiz, { useQuiz, validateQuiz } from '../src/lib';
import { singleQuiz } from './fixtures';

const invalid = { ...singleQuiz, questions: [] };

describe('public quiz validation', () => {
  it.each([undefined, null, 42, '', {}, [], { questions: [] }, { ...singleQuiz, questions: [null] }])
    ('returns errors without throwing for malformed data %j', (source) => {
      expect(validateQuiz(source).length).toBeGreaterThan(0);
    });

  it('reports question, timer and color errors without mutation or randomization', () => {
    const random = vi.spyOn(Math, 'random');
    const source = { ...singleQuiz, progressBarColor: 'red', questions: [{ ...singleQuiz.questions[0], correctAnswer: '99' }] };
    const before = JSON.stringify(source);
    expect(validateQuiz(source, { timer: 0, questionTimer: Infinity })).toEqual([
      'timer must be a finite number greater than or equal to 1.',
      'questionTimer must be a finite number greater than or equal to 1.',
      'Question 1: correctAnswer must be a valid 1-based answer number string.',
      'progressBarColor must be a three- or six-digit hex color.',
    ]);
    expect(JSON.stringify(source)).toBe(before);
    expect(random).not.toHaveBeenCalled();
    random.mockRestore();
    expect(validateQuiz(singleQuiz, { timer: 60 })).toEqual([]);
  });

  it('keeps the empty default and reports once per invalid mount in Strict Mode', () => {
    const onError = vi.fn();
    const view = render(<StrictMode><Quiz quiz={invalid} onError={onError} /></StrictMode>);
    expect(view.container.innerHTML).toBe('');
    expect(onError).toHaveBeenCalledExactlyOnceWith(validateQuiz(invalid));
    const replacement = vi.fn();
    view.rerender(<StrictMode><Quiz quiz={invalid} onError={replacement} /></StrictMode>);
    expect(replacement).not.toHaveBeenCalled();
    view.rerender(<StrictMode><Quiz key="new" quiz={invalid} onError={replacement} /></StrictMode>);
    expect(replacement).toHaveBeenCalledTimes(1);
  });

  it('renders errors and recovers with a new session key', () => {
    const onError = vi.fn();
    const renderError = (errors: readonly string[]) => <p role="alert">{errors.join(' ')}</p>;
    const view = render(<Quiz quiz={invalid} onError={onError} renderError={renderError} />);
    expect(screen.getByRole('alert').textContent).toBe(validateQuiz(invalid).join(' '));
    view.rerender(<Quiz quiz={singleQuiz} onError={onError} renderError={renderError} />);
    expect(screen.getByRole('alert')).toBeTruthy();
    view.rerender(<Quiz key="fixed" quiz={singleQuiz} onError={onError} renderError={renderError} />);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: 'Start Quiz' })).toBeTruthy();
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('reports presentation errors without changing headless color validation', () => {
    const source = { ...singleQuiz, progressBarColor: 'red' };
    const { result } = renderHook(() => useQuiz({ quiz: source }));
    expect(result.current.state.status).toBe('idle');
    const onError = vi.fn();
    render(<Quiz quiz={source} onError={onError} renderError={(errors) => <p>{errors[0]}</p>} />);
    expect(onError).toHaveBeenCalledExactlyOnceWith(validateQuiz(source));
    expect(screen.getByText(/three- or six-digit hex color/)).toBeTruthy();
  });

  it('detaches callback and renderer arrays and never reports valid quizzes', () => {
    const renderer = vi.fn((errors: readonly string[]) => <p>{errors.join(' ')}</p>);
    const onError = vi.fn((errors: readonly string[]) => { (errors as string[]).push('mutated'); });
    const view = render(<Quiz quiz={invalid} onError={onError} renderError={renderer} />);
    view.rerender(<Quiz quiz={invalid} onError={onError} renderError={renderer} />);
    expect(renderer.mock.lastCall?.[0]).toEqual(validateQuiz(invalid));
    expect(screen.queryByText(/mutated/)).toBeNull();
    view.rerender(<Quiz key="valid" quiz={singleQuiz} onError={onError} renderError={renderer} />);
    expect(onError).toHaveBeenCalledTimes(1);
  });
});
