import { HUB_SECTIONS, type HubModule } from '../lab-hub';

describe('isolated Lab hub catalogue', () => {
  it('has all seven existing modules exactly once and three discovery sections', () => {
    const ids = HUB_SECTIONS.flatMap((section) => section.modules.map((module) => module.id));
    const expected: HubModule[] = ['mini', 'box', 'duel', 'dermo', 'bonus', 'counter', 'sales'];
    expect(ids).toHaveLength(expected.length);
    expect(new Set(ids)).toEqual(new Set(expected));
    expect(HUB_SECTIONS.map((section) => section.title)).toEqual(['Oyna', 'Keşfet', 'Ustalaş']);
  });
  it('keeps bonus content explicitly in free reading, not a game or score', () => {
    const bonus = HUB_SECTIONS.find((section) => section.title === 'Keşfet')?.modules.find((module) => module.id === 'bonus');
    expect(bonus?.format).toContain('Serbest okuma');
  });
});
