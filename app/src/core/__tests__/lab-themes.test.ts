import { DEFAULT_LAB_THEME, getLabTheme, LAB_THEMES } from '../../prototype/lab-themes';

const luminance = (hex: string): number => {
  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};
const contrast = (a: string, b: string): number => {
  const values = [luminance(a), luminance(b)];
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
};

test('blue is the default, and all three themes can be selected', () => {
  expect(DEFAULT_LAB_THEME).toBe('blue');
  expect(LAB_THEMES.map(t => t.id)).toEqual(['blue', 'coral', 'pine']);
  LAB_THEMES.forEach(t => expect(getLabTheme(t.id)).toBe(t));
});

test.each(LAB_THEMES)('$name has sufficient text contrast', t => {
  const pairs = [
    [t.ink, t.background], [t.ink, t.surface], [t.muted, t.background],
    [t.muted, t.surface], [t.accentInk, t.background],
    [t.actionText, t.actionBackground], [t.heroInk, t.hero],
    [t.heroMuted, t.hero], [t.heroActionInk, t.heroAction],
  ];
  pairs.forEach(([a, b]) => expect(contrast(a, b)).toBeGreaterThanOrEqual(4.5));
});
