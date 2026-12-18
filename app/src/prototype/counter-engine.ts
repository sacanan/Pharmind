import { COUNTER_CASES } from './counter-content';

export const QUESTION_BUDGET = 2;

export interface CounterResult {
  asked: readonly number[];
  selected: number;
  relevant: number;
  correct: boolean;
  expected: number;
}

export interface CounterRun {
  round: number;
  asked: readonly number[];
  results: readonly CounterResult[];
}

export type CounterAction =
  | { type: 'ask' | 'choose'; round: number; index: number }
  | { type: 'next'; round: number }
  | { type: 'restart' };

export function startCounter(): CounterRun {
  return { round: 0, asked: [], results: [] };
}

export function counterReducer(run: CounterRun, action: CounterAction): CounterRun {
  if (action.type === 'restart') return startCounter();
  if (action.round !== run.round || run.round >= COUNTER_CASES.length) return run;
  const current = COUNTER_CASES[run.round];
  const answered = run.results.length > run.round;
  if (action.type === 'next') {
    return answered ? { ...run, round: run.round + 1, asked: [] } : run;
  }
  if (answered || !Number.isInteger(action.index) || action.index < 0) return run;
  if (action.type === 'ask') {
    if (run.asked.length >= QUESTION_BUDGET || run.asked.includes(action.index) || !current.questions[action.index]) return run;
    return { ...run, asked: [...run.asked, action.index] };
  }
  if (run.asked.length !== QUESTION_BUDGET || !current.choices[action.index]) return run;
  const relevant = run.asked.filter((i) => current.questions[i].relevant).length;
  const expected = relevant === QUESTION_BUDGET ? current.best : current.incomplete;
  return {
    ...run,
    results: [...run.results, {
      asked: run.asked, selected: action.index, relevant, correct: action.index === expected, expected,
    }],
  };
}
