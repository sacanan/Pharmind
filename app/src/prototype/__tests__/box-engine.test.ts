import { BOXES, BOX_A, BOX_B, BOX_ROUNDS, BOX_NOTICE, COUNTER_SENTENCE, HOME, HOME_TOTAL, NO_VERDICT } from '../box-content';
import { backLines, boxDays, costDifference, dailyB6, dailyCost, dailyMg, flip, fmt, totalB6, type LabelBox } from '../box-engine';

describe('Kutuyu Çevir hesapları', () => {
  it('günlük elementel magnezyum: A iki tabletin toplamı, B tek tablet; ikisi eşit', () => {
    expect(dailyMg(BOX_A)).toBe(200);
    expect(dailyMg(BOX_B)).toBe(200);
  });

  it('günlük maliyet ve fark', () => {
    expect(boxDays(BOX_A)).toBe(30);
    expect(dailyCost(BOX_A)).toBe(20);
    expect(dailyCost(BOX_B)).toBe(15);
    expect(costDifference(BOX_A, BOX_B)).toBe(5);
  });

  it('gün sayısını en az biriken tablet belirler; geçersiz veri null verir', () => {
    const uneven: LabelBox = { ...BOX_A, tablets: [{ ...BOX_A.tablets[0], count: 30 }, { ...BOX_A.tablets[1], count: 20 }] };
    expect(boxDays(uneven)).toBe(20);
    expect(dailyCost(uneven)).toBe(30);
    expect(boxDays({ ...BOX_A, tablets: [] })).toBeNull();
    expect(dailyCost({ ...BOX_A, tablets: [{ ...BOX_A.tablets[0], perDay: 0 }] })).toBeNull();
    expect(costDifference(BOX_A, { ...BOX_B, tablets: [] })).toBeNull();
  });

  it('B6: kutu 3 mg; evdeki ürün bilinmeden toplam yok, bilinince 2 + 1 + 4 = 7', () => {
    expect(dailyB6(BOX_A)).toBe(3);
    expect(dailyB6(BOX_B)).toBe(0);
    expect(totalB6(BOX_A, null)).toBeNull();
    expect(totalB6(BOX_A, { b6PerTablet: 0, tabletsPerDay: 1 })).toBeNull();
    expect(totalB6(BOX_A, { b6PerTablet: 4, tabletsPerDay: Number.NaN })).toBeNull();
    expect(totalB6(BOX_A, HOME)).toEqual({ parts: [2, 1, 4], total: 7 });
    expect(HOME_TOTAL.total).toBe(7);
  });

  it('günde birden fazla kullanım çarpılır', () => {
    expect(totalB6(BOX_B, { b6PerTablet: 4, tabletsPerDay: 2 })).toEqual({ parts: [0, 8], total: 8 });
  });

  it('sayı biçimi ve yüz çevirme', () => {
    expect(fmt(5)).toBe('5');
    expect(fmt(12.5)).toBe('12,50');
    expect(flip('front')).toBe('back');
    expect(flip('back')).toBe('front');
  });

  it('arka etiket satırları veriden üretilir ve elementel miktarları içerir', () => {
    const text = backLines(BOX_A).join(' ');
    expect(text).toContain('80 mg magnezyum (elementel), 2 mg B6');
    expect(text).toContain('120 mg magnezyum (elementel), 1 mg B6');
    expect(backLines(BOX_B).join(' ')).toContain('B6 eklenmemiş');
  });
});

describe('Kutuyu Çevir içeriği', () => {
  it('üç tur; her turda tam bir doğru seçenek, seçenekler benzersiz', () => {
    expect(BOX_ROUNDS).toHaveLength(3);
    for (const r of BOX_ROUNDS) {
      expect(r.options.filter((o) => o.correct)).toHaveLength(1);
      expect(new Set(r.options.map((o) => o.text)).size).toBe(r.options.length);
      expect(r.options.every((o) => o.feedback.trim().length > 0)).toBe(true);
    }
  });

  it('doğru yanıtlar: eşit, A günde 5 TL pahalı, henüz hesaplanamaz', () => {
    const correct = BOX_ROUNDS.map((r) => r.options.find((o) => o.correct)?.text);
    expect(correct).toEqual(['İkisi eşit', 'A günde 5 TL daha pahalı', 'Henüz hesaplanamaz']);
  });

  it('kutu kimlikleri A/B; demo uyarısı belirgin; klinik öneri veya eşik dili yok', () => {
    expect(BOXES.map((b) => b.id)).toEqual(['A', 'B']);
    expect(BOX_NOTICE).toContain('KURGUSAL DEMO');
    const all = [COUNTER_SENTENCE, NO_VERDICT, ...BOX_ROUNDS.flatMap((r) => [r.prompt, ...r.options.flatMap((o) => [o.text, o.feedback])])]
      .join(' ')
      .toLowerCase();
    expect(all).not.toMatch(/güvenli sınır|üst sınır|aşıyor|aşmıyor|önerilir|önermem|tavsiye|güvenlidir|zararsız|onaylı|doğrulandı/);
  });
});
