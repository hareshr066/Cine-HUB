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
  crimson: string;
  teal: string;
  emerald: string;
  tabBarBg: string;
}

export const THEATRE_DARK_THEME: CineThemeTokens = {
  name: 'dark',
  bg: '#08090D',
  surface: '#11141E',
  surfaceElevated: '#191D2B',
  border: 'rgba(255,255,255,0.10)',
  text: '#F5F6FA',
  textMuted: '#9CA3AF',
  gold: '#F5B942',
  goldSoft: 'rgba(245,185,66,0.16)',
  crimson: '#EF4444',
  teal: '#14B8A6',
  emerald: '#10B981',
  tabBarBg: '#0D1017',
};

export const THEATRE_LIGHT_THEME: CineThemeTokens = {
  name: 'light',
  bg: '#F7F4EC',
  surface: '#FFFFFF',
  surfaceElevated: '#EFEAE0',
  border: 'rgba(17,24,39,0.12)',
  text: '#111827',
  textMuted: '#4B5563',
  gold: '#B45309',
  goldSoft: 'rgba(180,83,9,0.12)',
  crimson: '#DC2626',
  teal: '#0D9488',
  emerald: '#059669',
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
