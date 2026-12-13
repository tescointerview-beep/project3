export const COLORS = {
  primary: '#16794C',
  primaryDark: '#0E5535',
  primaryLight: '#E7F5EE',
  secondary: '#FF7A00',
  secondaryLight: '#FFF2E5',
  background: '#F6F8F7',
  surface: '#FFFFFF',
  surfaceMuted: '#F0F3F1',
  textPrimary: '#13221A',
  textSecondary: '#54645B',
  textMuted: '#86948C',
  border: '#E1E7E4',
  danger: '#D32F2F',
  dangerLight: '#FDECEC',
  warning: '#ED6C02',
  warningLight: '#FFF4E5',
  success: '#16794C',
  successLight: '#E7F5EE',
  white: '#FFFFFF',
  shadow: '#0C1A12',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const TYPOGRAPHY = {
  h1: {fontSize: 24, fontWeight: '700' as const, lineHeight: 30},
  h2: {fontSize: 20, fontWeight: '700' as const, lineHeight: 26},
  h3: {fontSize: 16, fontWeight: '700' as const, lineHeight: 22},
  body: {fontSize: 14, fontWeight: '400' as const, lineHeight: 20},
  bodyBold: {fontSize: 14, fontWeight: '600' as const, lineHeight: 20},
  caption: {fontSize: 12, fontWeight: '500' as const, lineHeight: 16},
  small: {fontSize: 11, fontWeight: '600' as const, lineHeight: 14},
} as const;
