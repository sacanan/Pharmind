import { DERMO_ROUNDS } from '../dermo-content';
import { dermoReducer, dermoScore, isDermoCorrect, startDermo } from '../dermo-engine';

describe('dermokozmetik akademisi demo', () => {
  it('yedi kaynaklı alıştırma, geçerli kimlik ve cevaplar', () => {
    expect(DERMO_ROUNDS).toHaveLength(7);
    expect(new Set(DERMO_ROUNDS.map((r) => r.id)).size).toBe(7);
    for (const r of DERMO_ROUNDS) {
      expect(r.id.startsWith('lab-')).toBe(true);
      expect(r.sources.length).toBeGreaterThan(0);
      if (r.kind === 'order') {
        expect(new Set(r.correctOrder).size).toBe(r.correctOrder.length);
        r.correctOrder.forEach((i) => expect(r.options[i]).toBeTruthy());
      } else expect(r.options[r.correct]).toBeTruthy();
    }
  });

  it('erken geçiş, geçersiz seçenek, çift cevap ve eski turun eylemi yok sayılır', () => {
    let run = startDermo();
    expect(dermoReducer(run, { type: 'next', index: 0 })).toBe(run);
    expect(dermoReducer(run, { type: 'pick', index: 0, option: 99 })).toBe(run);
    run = dermoReducer(run, { type: 'pick', index: 0, option: 1 });
    expect(dermoReducer(run, { type: 'pick', index: 0, option: 0 })).toBe(run);
    run = dermoReducer(run, { type: 'next', index: 0 });
    expect(dermoReducer(run, { type: 'next', index: 0 })).toBe(run);
  });

  it('rutin eksik gönderilemez, çift eklenemez, geri alma ve yanlış sıra çalışır', () => {
    const run = { ...startDermo(), index: 5, answers: [1, 0, 2, 1, 1] };
    const incomplete = dermoReducer(run, { type: 'submit', index: 5 });
    expect(incomplete).toBe(run);
    const one = dermoReducer(run, { type: 'pick', index: 5, option: 0 });
    expect(dermoReducer(one, { type: 'pick', index: 5, option: 0 })).toBe(one);
    const undone = dermoReducer(one, { type: 'undo', index: 5 });
    expect(undone.order).toEqual([]);
    const two = dermoReducer(one, { type: 'pick', index: 5, option: 1 });
    const three = dermoReducer(two, { type: 'pick', index: 5, option: 3 });
    expect(dermoReducer(three, { type: 'pick', index: 5, option: 2 })).toBe(three);
    const submitted = dermoReducer(three, { type: 'submit', index: 5 });
    expect(isDermoCorrect(DERMO_ROUNDS[5], submitted.answers[5])).toBe(false);
    expect(dermoReducer(submitted, { type: 'undo', index: 5 })).toBe(submitted);
  });

  it('tüm alıştırmalar tamamlanabilir; yeniden başlatma temiz durum üretir', () => {
    let run = startDermo();
    DERMO_ROUNDS.forEach((r, index) => {
      if (r.kind === 'order') {
        r.correctOrder.forEach((option) => { run = dermoReducer(run, { type: 'pick', index, option }); });
        run = dermoReducer(run, { type: 'submit', index });
      } else run = dermoReducer(run, { type: 'pick', index, option: r.correct });
      run = dermoReducer(run, { type: 'next', index });
    });
    expect(dermoScore(run)).toBe(7);
    expect(run.index).toBe(7);
    expect(dermoReducer(run, { type: 'next', index: 7 })).toBe(run);
    expect(dermoReducer(run, { type: 'restart' })).toEqual(startDermo());
  });
});
