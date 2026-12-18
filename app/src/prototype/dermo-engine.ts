import { DERMO_ROUNDS, type DermoRound } from './dermo-content';

export type DermoAnswer = number | readonly number[];
export interface DermoRun {
  index: number;
  answers: readonly DermoAnswer[];
  order: readonly number[];
}
export type DermoAction =
  | { type: 'pick'; index: number; option: number }
  | { type: 'undo' | 'submit' | 'next'; index: number }
  | { type: 'restart' };

export function startDermo(): DermoRun {
  return { index: 0, answers: [], order: [] };
}

export function isDermoCorrect(round: DermoRound, answer: DermoAnswer): boolean {
  if (round.kind !== 'order') return answer === round.correct;
  return typeof answer !== 'number' && answer.length === round.correctOrder.length &&
    answer.every((option, i) => option === round.correctOrder[i]);
}

export function dermoReducer(run: DermoRun, action: DermoAction): DermoRun {
  if (action.type === 'restart') return startDermo();
  if (action.index !== run.index || run.index >= DERMO_ROUNDS.length) return run;
  const round = DERMO_ROUNDS[run.index];
  const answered = run.answers.length > run.index;
  if (action.type === 'next') return answered ? { ...run, index: run.index + 1, order: [] } : run;
  if (answered) return run;
  if (action.type === 'undo') return round.kind === 'order' && run.order.length ? { ...run, order: run.order.slice(0, -1) } : run;
  if (action.type === 'submit') {
    if (round.kind !== 'order' || run.order.length !== round.correctOrder.length) return run;
    return { ...run, answers: [...run.answers, run.order] };
  }
  if (action.type !== 'pick' || !Number.isInteger(action.option) || !round.options[action.option]) return run;
  if (round.kind !== 'order') return { ...run, answers: [...run.answers, action.option] };
  if (run.order.includes(action.option) || run.order.length >= round.correctOrder.length) return run;
  return { ...run, order: [...run.order, action.option] };
}

export function dermoScore(run: DermoRun): number {
  return run.answers.filter((answer, index) => isDermoCorrect(DERMO_ROUNDS[index], answer)).length;
}
