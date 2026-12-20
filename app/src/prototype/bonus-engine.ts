import { BONUS_CARDS, type BonusCard, type BonusCategory } from './bonus-content';

export type BonusFilter = 'Tümü' | BonusCategory | 'Okuma listem';

export function bonusList(filter: BonusFilter, saved: readonly string[]): readonly BonusCard[] {
  if (filter === 'Tümü') return BONUS_CARDS;
  if (filter === 'Okuma listem') return BONUS_CARDS.filter((card) => saved.includes(card.id));
  return BONUS_CARDS.filter((card) => card.category === filter);
}

export function toggleBonusSaved(saved: readonly string[], id: string): readonly string[] {
  if (!BONUS_CARDS.some((card) => card.id === id)) return saved;
  return saved.includes(id) ? saved.filter((entry) => entry !== id) : [...saved, id];
}
