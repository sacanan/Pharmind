import { SALES_CASES, SALES_SOURCES } from '../sales-content';
import { salesAnswer, salesReducer, salesSummary, startSales } from '../sales-engine';

describe('Sales Academy Lab', () => {
  it('contains four unique cases, two steps each and exactly one appropriate option per step', () => {
    expect(SALES_CASES).toHaveLength(4);
    expect(new Set(SALES_CASES.map((c) => c.id)).size).toBe(4);
    for (const c of SALES_CASES) {
      expect(c.steps).toHaveLength(2);
      for (const step of c.steps) expect(step.options.filter((o) => o.appropriate)).toHaveLength(1);
    }
    expect(SALES_SOURCES.every((s) => s.url.startsWith('https://'))).toBe(true);
  });
  it('completes all eight decisions, preserving per-skill results and resetting', () => {
    let run = startSales();
    for (let i = 0; i < SALES_CASES.length; i++) {
      for (let step = 0; step < 2; step++) {
        const option = SALES_CASES[i].steps[step].options.findIndex((o) => o.appropriate);
        run = salesReducer(run, { type: 'choose', caseIndex: i, step, option });
        expect(salesAnswer(run)?.appropriate).toBe(true);
        run = salesReducer(run, { type: 'next', caseIndex: i, step });
      }
    }
    expect(run.caseIndex).toBe(4);
    expect(run.answers).toHaveLength(8);
    expect(salesSummary(run).map((s) => s.correct)).toEqual([2, 2, 2, 2]);
    expect(salesReducer(run, { type: 'restart' })).toEqual(startSales());
  });
  it('rejects invalid, stale, premature and repeated actions', () => {
    const run = startSales();
    expect(salesReducer(run, { type: 'next', caseIndex: 0, step: 0 })).toBe(run);
    expect(salesReducer(run, { type: 'choose', caseIndex: 0, step: 0, option: 99 })).toBe(run);
    const answered = salesReducer(run, { type: 'choose', caseIndex: 0, step: 0, option: 0 });
    expect(salesAnswer(answered)?.appropriate).toBe(false);
    expect(salesReducer(answered, { type: 'choose', caseIndex: 0, step: 0, option: 1 })).toBe(answered);
    const next = salesReducer(answered, { type: 'next', caseIndex: 0, step: 0 });
    expect(salesReducer(next, { type: 'next', caseIndex: 0, step: 0 })).toBe(next);
    expect(salesReducer(next, { type: 'choose', caseIndex: 0, step: 0, option: 1 })).toBe(next);
  });
});
