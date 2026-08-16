import { Platform, type TextStyle } from 'react-native';
import { darkColors, lightColors } from './colors';

export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

const fontFamilies = {
  regular:
    Platform.select({ ios: 'System', android: 'sans-serif' }) ?? 'System',
  medium:
    Platform.select({ ios: 'System', android: 'sans-serif-medium' }) ??
    'System',
} as const;

export const typography = {
  display: {
    fontFamily: fontFamilies.medium,
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
  },
  title: {
    fontFamily: fontFamilies.medium,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
  },
  heading: {
    fontFamily: fontFamilies.medium,
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
  },
  label: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  caption: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 18,
  },
} as const satisfies Record<string, TextStyle>;

type ThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  surfaceRaised: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  onPrimary: string;
  border: string;
  inputBackground: string;
  danger: string;
  success: string;
};

export type AppTheme = {
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
};

export const lightTheme: AppTheme = {
  isDark: false,
  colors: { ...lightColors },
  spacing,
  radii,
  typography,
};

export const darkTheme: AppTheme = {
  isDark: true,
  colors: { ...darkColors },
  spacing,
  radii,
  typography,
};
