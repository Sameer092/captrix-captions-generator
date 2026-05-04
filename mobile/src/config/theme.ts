export const colors = {
  bg: '#0B0B12',
  bgElevated: '#15151F',
  surface: '#1E1E2C',
  border: '#2A2A3A',
  text: '#FFFFFF',
  textMuted: '#A0A0B5',
  textFaint: '#6B6B82',
  primary: '#7C5CFF',
  primaryDark: '#5A3FE0',
  accent: '#3FB6FF',
  danger: '#FF5C7A',
  success: '#3FE0A0',
};

export const gradients = {
  brand: ['#7C5CFF', '#3FB6FF'] as const,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  display: { fontSize: 32, fontWeight: '800' as const, color: colors.text },
  h1: { fontSize: 26, fontWeight: '700' as const, color: colors.text },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 15, fontWeight: '500' as const, color: colors.text },
  caption: { fontSize: 13, fontWeight: '500' as const, color: colors.textMuted },
};
