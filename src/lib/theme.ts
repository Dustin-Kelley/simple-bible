import { DarkTheme, DefaultTheme } from 'expo-router';

type Theme = typeof DefaultTheme;

/** Matches `@youversion/platform-react-native-expo-ui` semantic `tokens.card` (palette gray2 / gray45). */
export const CARD_SURFACE = {
  light: '#fcfafa',
  dark: '#232121',
} as const;

export const THEME = {
  light: {
    background: 'hsl(0 0% 100%)',
    foreground: 'hsl(223 14% 10%)',
    card: CARD_SURFACE.light,
    cardForeground: 'hsl(223 14% 10%)',
    popover: 'hsl(0 0% 100%)',
    popoverForeground: 'hsl(223 14% 10%)',
    primary: 'hsl(354 77% 56%)',
    primaryForeground: 'hsl(0 0% 100%)',
    secondary: 'hsl(220 16% 96%)',
    secondaryForeground: 'hsl(223 14% 10%)',
    muted: 'hsl(220 16% 96%)',
    mutedForeground: 'hsl(218 8% 57%)',
    accent: 'hsl(353 82% 96%)',
    accentForeground: 'hsl(354 77% 56%)',
    destructive: 'hsl(354 77% 56%)',
    border: 'hsl(220 14% 93%)',
    input: 'hsl(220 14% 93%)',
    ring: 'hsl(354 77% 56%)',
    radius: '0.625rem',
    chart1: 'hsl(12 76% 61%)',
    chart2: 'hsl(173 58% 39%)',
    chart3: 'hsl(197 37% 24%)',
    chart4: 'hsl(43 74% 66%)',
    chart5: 'hsl(27 87% 67%)',
  },
  dark: {
    background: 'hsl(225 13% 6%)',
    foreground: 'hsl(220 13% 95%)',
    card: CARD_SURFACE.dark,
    cardForeground: 'hsl(220 13% 95%)',
    popover: 'hsl(222 13% 10%)',
    popoverForeground: 'hsl(220 13% 95%)',
    primary: 'hsl(355 100% 65%)',
    primaryForeground: 'hsl(225 13% 6%)',
    secondary: 'hsl(222 13% 10%)',
    secondaryForeground: 'hsl(220 13% 95%)',
    muted: 'hsl(222 13% 10%)',
    mutedForeground: 'hsl(218 8% 55%)',
    accent: 'hsl(352 39% 15%)',
    accentForeground: 'hsl(355 100% 65%)',
    destructive: 'hsl(355 100% 65%)',
    border: 'hsl(220 12% 16%)',
    input: 'hsl(220 12% 16%)',
    ring: 'hsl(355 100% 65%)',
    radius: '0.625rem',
    chart1: 'hsl(220 70% 50%)',
    chart2: 'hsl(160 60% 45%)',
    chart3: 'hsl(30 80% 55%)',
    chart4: 'hsl(280 65% 60%)',
    chart5: 'hsl(340 75% 55%)',
  },
};

export const NAV_THEME: Record<'light' | 'dark', Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};
