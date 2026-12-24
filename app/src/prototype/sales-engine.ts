import { SALES_CASES } from './sales-content';

export interface SalesAnswer {
  caseIndex: number;
  step: number;
  option: number;
  appropriate: boolean;
}
export interface SalesRun {
  caseIndex: number;
  step: number;
  answers: readonly SalesAnswer[];
}
export type SalesAction =
  | { type: 'choose'; caseIndex: number; step: number; option: number }
  | { type: 'next'; caseIndex: number; step: number }
  | { type: 'restart' };
export function startSales(): SalesRun {
  return { caseIndex: 0, step: 0, answers: [] };
}
export function salesAnswer(run: SalesRun): SalesAnswer | undefined {
  return run.answers.find((a) => a.caseIndex === run.caseIndex && a.step === run.step);
}
export function salesReducer(run: SalesRun, action: SalesAction): SalesRun {
  if (action.type === 'restart') return startSales();
  if (action.caseIndex !== run.caseIndex || action.step !== run.step) return run;
  const current = SALES_CASES[run.caseIndex]?.steps[run.step];
  if (!current) return run;
  const answered = salesAnswer(run);
  if (action.type === 'next') {
    if (!answered) return run;
    return run.step === 0 ? { ...run, step: 1 } : { ...run, step: 0, caseIndex: run.caseIndex + 1 };
  }
  if (answered || !Number.isInteger(action.option) || action.option < 0) return run;
  const choice = current.options[action.option];
  if (!choice) return run;
  return { ...run, answers: [...run.answers, {
    caseIndex: run.caseIndex, step: run.step, option: action.option, appropriate: choice.appropriate,
  }] };
}
export function salesSummary(run: SalesRun) {
  return SALES_CASES.map((c, caseIndex) => ({
    skill: c.skill,
    correct: run.answers.filter((a) => a.caseIndex === caseIndex && a.appropriate).length,
    total: c.steps.length,
  }));
}
