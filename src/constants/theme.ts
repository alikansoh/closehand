/**
 * CloseHand brand theme.
 * Colors, fonts and spacing tokens used across the app.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Brand = {
  primaryDark: '#0D1B2A',   // navy - headers, nav bars, dark backgrounds
  primaryBlue: '#1565FF',   // primary buttons, links
  secondaryBlue: '#4DA9FF', // accents, icons, gradients
  accentOrange: '#FFC107',  // CTAs, highlights, underline accents
  neutralLight: '#F2F4F7',  // light surfaces / cards
} as const;

export const Colors = {
  light: {
    text: Brand.primaryDark,
    background: '#ffffff',
    backgroundElement: Brand.neutralLight,
    backgroundSelected: '#E4ECFB',
    textSecondary: '#5B6472',
    tint: Brand.primaryBlue,
    accent: Brand.accentOrange,
  },
  dark: {
    text: '#ffffff',
    background: Brand.primaryDark,
    backgroundElement: '#152A40',
    backgroundSelected: '#1E3A5C',
    textSecondary: '#B0BAC6',
    tint: Brand.secondaryBlue,
    accent: Brand.accentOrange,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'Poppins_400Regular',
    semibold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'Poppins_400Regular',
    semibold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
    mono: 'monospace',
  },
  web: {
    sans: 'Poppins_400Regular, sans-serif',
    semibold: 'Poppins_600SemiBold, sans-serif',
    bold: 'Poppins_700Bold, sans-serif',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;