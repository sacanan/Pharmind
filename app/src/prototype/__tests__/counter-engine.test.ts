import { COUNTER_CASES } from '../counter-content';
import { counterReducer, startCounter, QUESTION_BUDGET } from '../counter-engine';

describe('eczane tezgâhı demo', () => {
  it('her vakada iki gerekli soru ve farklı tam/eksik karar vardır', () => {
    for (const c of COUNTER_CASES) {
      expect(c.questions.filter((q) => q.relevant)).toHaveLength(QUESTION_BUDGET);
      expect(c.id.startsWith('lab-')).toBe(true);
      expect(c.best).not.toBe(c.incomplete);
      expect(c.choices[c.best]).toBeTruthy();
      expect(c.choices[c.incomplete]).toBeTruthy();
    }
  });

  it('erken kararları, tekrarlı soruları, fazla istekleri ve eski vaka eylemlerini reddeder', () => {
    let run = startCounter();
    expect(counterReducer(run, { type: 'choose', round: 0, index: 1 })).toBe(run);
    expect(counterReducer(run, { type: 'next', round: 0 })).toBe(run);
    run = counterReducer(run, { type: 'ask', round: 0, index: 0 });
    expect(counterReducer(run, { type: 'ask', round: 0, index: 0 })).toBe(run);
    expect(counterReducer(run, { type: 'ask', round: 0, index: 99 })).toBe(run);
    run = counterReducer(run, { type: 'ask', round: 0, index: 2 });
    expect(counterReducer(run, { type: 'ask', round: 0, index: 1 })).toBe(run);
    run = counterReducer(run, { type: 'choose', round: 0, index: 1 });
    expect(run.results[0]).toMatchObject({ correct: true, relevant: 2 });
    expect(counterReducer(run, { type: 'choose', round: 0, index: 1 })).toBe(run);
    run = counterReducer(run, { type: 'next', round: 0 });
    expect(counterReducer(run, { type: 'next', round: 0 })).toBe(run);
    expect(run.asked).toEqual([]);
  });

  it('bilgi eksikken uygun karar eksikliği gidermektir; tahmin doğru sayılmaz', () => {
    let run = startCounter();
    run = counterReducer(run, { type: 'ask', round: 0, index: 0 });
    run = counterReducer(run, { type: 'ask', round: 0, index: 1 });
    const guessed = counterReducer(run, { type: 'choose', round: 0, index: 1 });
    expect(guessed.results[0]).toMatchObject({ correct: false, expected: 2, relevant: 1 });
    const cautious = counterReducer(run, { type: 'choose', round: 0, index: 2 });
    expect(cautious.results[0]).toMatchObject({ correct: true, relevant: 1 });
  });

  it('üç vakayı tamamlar, bitişte eylemleri reddeder ve yeniden başlatır', () => {
    let run = startCounter();
    for (const [round, c] of COUNTER_CASES.entries()) {
      c.questions.forEach((q, index) => {
        if (q.relevant) run = counterReducer(run, { type: 'ask', round, index });
      });
      run = counterReducer(run, { type: 'choose', round, index: c.best });
      run = counterReducer(run, { type: 'next', round });
    }
    expect(run.round).toBe(3);
    expect(run.results).toHaveLength(3);
    expect(run.results.every((r) => r.correct && r.relevant === 2)).toBe(true);
    expect(counterReducer(run, { type: 'next', round: 3 })).toBe(run);
    expect(counterReducer(run, { type: 'restart' })).toEqual(startCounter());
  });
});
