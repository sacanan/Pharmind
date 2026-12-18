import { DUEL_ROUNDS, type DuelPick, type DuelProduct, type DuelRound } from './duel-content';

export function costPer100(p: DuelProduct): number {
  return (p.price * 100) / (p.elementalMg * p.days);
}

export function expectedPick(round: DuelRound): DuelPick {
  if (round.criterion === 'evidence') return round.expected;
  // Kesirleri yuvarlamadan karşılaştır; eşitlikte bir ürün kazanan ilan edilmez.
  const a = round.a.price * round.b.elementalMg * round.b.days;
  const b = round.b.price * round.a.elementalMg * round.a.days;
  return a < b ? 'a' : b < a ? 'b' : 'neither';
}

export interface DuelRun {
  index: number;
  answers: readonly DuelPick[];
}

export type DuelAction =
  | { type: 'answer'; index: number; pick: DuelPick }
  | { type: 'next'; index: number }
  | { type: 'restart' };

export function startDuel(): DuelRun {
  return { index: 0, answers: [] };
}

export function duelReducer(run: DuelRun, action: DuelAction): DuelRun {
  if (action.type === 'restart') return startDuel();
  if (action.index !== run.index || run.index >= DUEL_ROUNDS.length) return run;
  const answered = run.answers.length > run.index;
  if (action.type === 'next') return answered ? { ...run, index: run.index + 1 } : run;
  if (answered || !(['a', 'b', 'neither'] as const).includes(action.pick)) return run;
  return { ...run, answers: [...run.answers, action.pick] };
}

export function correctCount(run: DuelRun): number {
  return run.answers.filter((pick, index) => pick === expectedPick(DUEL_ROUNDS[index])).length;
}
