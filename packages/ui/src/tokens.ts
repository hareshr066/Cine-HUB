export type ThemeName = 'dark' | 'light';

export interface CineThemeTokens {
  name: ThemeName;
  bg: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textMuted: string;
  gold: string;
  goldSoft: string;
  signalGreen: string;
  accentOrange: string;
  crimson: string;
  teal: string;
  emerald: string;
  tabBarBg: string;
}

export const THEATRE_DARK_THEME: CineThemeTokens = {
  name: 'dark',
  bg: '#14181C',
  surface: '#1F252B',
  surfaceElevated: '#2C3440',
  border: 'rgba(154,176,199,0.16)',
  text: '#FFFFFF',
  textMuted: '#9AB0C7',
  gold: '#F5B942',
  goldSoft: 'rgba(245,185,66,0.16)',
  signalGreen: '#00E054',
  accentOrange: '#FF8000',
  crimson: '#EF4444',
  teal: '#40BCF4',
  emerald: '#00E054',
  tabBarBg: '#14181C',
};

export const THEATRE_LIGHT_THEME: CineThemeTokens = {
  name: 'light',
  bg: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceElevated: '#E8ECF1',
  border: 'rgba(20,24,28,0.12)',
  text: '#14181C',
  textMuted: '#556677',
  gold: '#B45309',
  goldSoft: 'rgba(180,83,9,0.12)',
  signalGreen: '#00A83E',
  accentOrange: '#E06D00',
  crimson: '#DC2626',
  teal: '#0284C7',
  emerald: '#00A83E',
  tabBarBg: '#FFFFFF',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  full: 9999,
} as const;

export const TOUCH_TARGET_MIN = 44;

export const TYPOGRAPHY = {
  displayFont: 'NotoSansTamil_700Bold',
  bodyFont: 'NotoSansTamil_400Regular',
  semiBoldFont: 'NotoSansTamil_600SemiBold',
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    hero: 28,
  },
} as const;

export function getThemeTokens(mode: ThemeName): CineThemeTokens {
  return mode === 'light' ? THEATRE_LIGHT_THEME : THEATRE_DARK_THEME;
}
