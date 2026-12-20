import { BONUS_CARDS, BONUS_CATEGORIES } from '../bonus-content';
import { bonusList, toggleBonusSaved } from '../bonus-engine';

describe('bonus bilgiler demo', () => {
  it('yedi kart ve benzersiz demo kimlikleri, kaynak ve güvenlik sınırı', () => {
    expect(BONUS_CARDS).toHaveLength(7);
    expect(new Set(BONUS_CARDS.map((card) => card.id)).size).toBe(7);
    for (const card of BONUS_CARDS) {
      expect(card.id.startsWith('lab-')).toBe(true);
      expect(card.sources.length).toBeGreaterThan(0);
      expect(card.sources.every((source) => source.url.startsWith('https://'))).toBe(true);
      expect(card.practice).toBeTruthy();
      expect(card.caution).toBeTruthy();
    }
  });

  it('kategori filtreleri kayıt durumundan bağımsızdır', () => {
    expect(bonusList('Tümü', [])).toHaveLength(7);
    expect(bonusList(BONUS_CATEGORIES[0], [])).toHaveLength(3);
    expect(bonusList(BONUS_CATEGORIES[1], [])).toHaveLength(4);
    expect(bonusList('Okuma listem', [])).toEqual([]);
  });

  it('okuma listesine ekleme ve çıkarma; geçersiz kimliğin etkisi yok', () => {
    const initial: readonly string[] = [];
    const id = BONUS_CARDS[0].id;
    const saved = toggleBonusSaved(initial, id);
    expect(initial).toEqual([]);
    expect(saved).toEqual([id]);
    expect(bonusList('Okuma listem', saved).map((card) => card.id)).toEqual([id]);
    expect(toggleBonusSaved(saved, 'unknown')).toBe(saved);
    expect(toggleBonusSaved(saved, id)).toEqual([]);
  });

  it('okuma listesi sadece tanınan kartları katalog sırasıyla döndürür', () => {
    const ids = [BONUS_CARDS[6].id, BONUS_CARDS[0].id, 'unknown'];
    expect(bonusList('Okuma listem', ids).map((card) => card.id)).toEqual([BONUS_CARDS[0].id, BONUS_CARDS[6].id]);
  });
});
