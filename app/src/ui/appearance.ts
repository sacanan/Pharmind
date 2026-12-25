import { createContext, useContext } from 'react';

/** Optional visual overrides. Production callers without a provider retain the existing styles. */
export interface Appearance {
  background: string;
  actionBackground: string;
  actionText: string;
  accentInk: string;
  radius: number;
}
export const AppearanceContext = createContext<Appearance | null>(null);
export const useAppearance = (): Appearance | null => useContext(AppearanceContext);
