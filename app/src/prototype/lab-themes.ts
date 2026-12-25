import type { Appearance } from '../ui/appearance';

export type LabThemeId = 'blue' | 'coral' | 'pine';
export interface LabTheme extends Appearance {
  id: LabThemeId;
  name: string;
  ink: string;
  muted: string;
  surface: string;
  edge: string;
  accent: string;
  soft: string;
  highlight: string;
  hero: string;
  heroInk: string;
  heroMuted: string;
  heroAction: string;
  heroActionInk: string;
  tile: boolean;
}
export const LAB_THEMES: readonly LabTheme[] = [
  {
    id: 'blue', name: 'Mavi-sarı', background: '#F9FBFF', ink: '#10213A', muted: '#45566D',
    surface: '#FFFFFF', edge: '#B9C7DB', accent: '#F7C945', soft: '#E3EEFF', highlight: '#FFF0A8',
    accentInk: '#143CAD', actionBackground: '#1744D2', actionText: '#FFFFFF', radius: 14,
    hero: '#E2EEFF', heroInk: '#10213A', heroMuted: '#40536D',
    heroAction: '#1744D2', heroActionInk: '#FFFFFF', tile: false,
  },
  {
    id: 'coral', name: 'Mercan', background: '#FFF9F1', ink: '#18232A', muted: '#4E585D',
    surface: '#FFFCF7', edge: '#D5C5B9', accent: '#FF8561', soft: '#D9EEE9', highlight: '#FFD2AA',
    accentInk: '#9D301F', actionBackground: '#B93C25', actionText: '#FFFFFF', radius: 18,
    hero: '#FFE8D1', heroInk: '#18232A', heroMuted: '#4E4945',
    heroAction: '#B93C25', heroActionInk: '#FFFFFF', tile: true,
  },
  {
    id: 'pine', name: 'Koyu yeşil', background: '#FBF9F4', ink: '#092D28', muted: '#435B55',
    surface: '#FFFDFA', edge: '#B9C9C1', accent: '#F7A249', soft: '#CCF4DF', highlight: '#FBD4B0',
    accentInk: '#075B4D', actionBackground: '#096153', actionText: '#FFFFFF', radius: 16,
    hero: '#083D35', heroInk: '#FFFFFF', heroMuted: '#DCF4EA',
    heroAction: '#A5F1CA', heroActionInk: '#083D35', tile: false,
  },
];
export const DEFAULT_LAB_THEME: LabThemeId = 'blue';
export const getLabTheme = (id: LabThemeId): LabTheme => LAB_THEMES.find(t => t.id === id) ?? LAB_THEMES[0];
