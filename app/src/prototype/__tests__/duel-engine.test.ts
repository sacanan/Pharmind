import { DUEL_ROUNDS, type DuelRound } from '../duel-content';
import { correctCount, costPer100, duelReducer, expectedPick, startDuel } from '../duel-engine';

describe('ürün düellosu demo', () => {
  it('kurgusal etiketler pozitif ve bilimsel turlar kaynaklı', () => {
    expect(new Set(DUEL_ROUNDS.map((r) => r.id)).size).toBe(DUEL_ROUNDS.length);
    for (const r of DUEL_ROUNDS) {
      expect(r.id.startsWith('lab-')).toBe(true);
      for (const p of [r.a, r.b]) {
        expect(p.elementalMg).toBeGreaterThan(0);
        expect(p.days).toBeGreaterThan(0);
        expect(p.price).toBeGreaterThan(0);
      }
      if (r.criterion === 'evidence') expect(r.sources.length).toBeGreaterThan(0);
      expect(r.limit).toBeTruthy();
    }
  });

  it('ölçüt başına A, B ve belirlenemez sonucunu destekler', () => {
    expect(DUEL_ROUNDS.map(expectedPick)).toEqual(['a', 'neither', 'neither', 'b', 'b']);
  });

  it('fiyatı toplam elementel miktara böler, yuvarlamadan ve eşitliği koruyarak karşılaştırır', () => {
    const cost = DUEL_ROUNDS[4];
    expect(costPer100(cost.a)).toBe(12);
    expect(costPer100(cost.b)).toBe(8);
    const equal: DuelRound = { ...cost, criterion: 'cost', a: { ...cost.a, price: 240 } };
    expect(expectedPick(equal)).toBe('neither');
  });

  it('erken geçişi, çift tıklamayı ve önceki tur eylemini engeller', () => {
    let run = startDuel();
    expect(duelReducer(run, { type: 'next', index: 0 })).toBe(run);
    run = duelReducer(run, { type: 'answer', index: 0, pick: 'a' });
    expect(duelReducer(run, { type: 'answer', index: 0, pick: 'b' })).toBe(run);
    run = duelReducer(run, { type: 'next', index: 0 });
    expect(duelReducer(run, { type: 'next', index: 0 })).toBe(run);
    expect(duelReducer(run, { type: 'answer', index: 0, pick: 'a' })).toBe(run);
  });

  it('beş turu tamamlar, yanlış yanıtı saymaz ve yeniden başlatır', () => {
    let run = startDuel();
    DUEL_ROUNDS.forEach((r, index) => {
      run = duelReducer(run, { type: 'answer', index, pick: index === 0 ? 'b' : expectedPick(r) });
      run = duelReducer(run, { type: 'next', index });
    });
    expect(run.index).toBe(5);
    expect(correctCount(run)).toBe(4);
    expect(duelReducer(run, { type: 'next', index: 5 })).toBe(run);
    expect(duelReducer(run, { type: 'restart' })).toEqual(startDuel());
  });
});
