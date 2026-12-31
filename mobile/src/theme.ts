export const colors = {
  background: '#FAF9F6',
  surface: '#FFFFFF',
  surfaceMuted: '#F3F0EA',
  text: '#111111',
  textSecondary: '#6B655E',
  textMuted: '#9A938B',
  border: '#E8E3DB',
  accent: '#B85C38',
  accentSoft: '#F6E8E2',
  success: '#1F6F4A',
  successSoft: '#E6F4EC',
  danger: '#B42318',
  dangerSoft: '#FEECEB',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.6,
    color: colors.text,
  },
  title: {
    fontSize: 20,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
    color: colors.text,
  },
  heading: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
  },
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
    color: colors.text,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: colors.textSecondary,
  },
} as const;
