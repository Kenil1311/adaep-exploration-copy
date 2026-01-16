// Theme Registry
// All themes are registered here for runtime selection

import { Theme } from './types';
import { spaceTheme } from './space';
import { corporateTheme } from './corporate';

export * from './types';

export const themes: Record<string, Theme> = {
  space: spaceTheme,
  corporate: corporateTheme,
};

export const defaultTheme = 'space';

export const themeOptions = [
  { id: 'space', name: 'Theme A – Space' },
  { id: 'corporate', name: 'Theme B – Capsule' },
];

export { spaceTheme, corporateTheme };
