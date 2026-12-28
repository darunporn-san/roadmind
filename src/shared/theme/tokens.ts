export type ThemeColors = {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  border: string;
  danger: string;
};

export type Theme = {
  dark: boolean;
  colors: ThemeColors;
  spacing: readonly [4, 8, 12, 16, 24, 32];
  typography: {
    title: number;
    body: number;
    label: number;
  };
  radius: {
    small: number;
    medium: number;
  };
  touchTarget: number;
};

const spacing = [4, 8, 12, 16, 24, 32] as const;
const typography = { title: 28, body: 17, label: 14 } as const;
const radius = { small: 8, medium: 16 } as const;

export const lightTheme: Theme = {
  dark: false,
  colors: {
    background: '#F7F8FA',
    surface: '#FFFFFF',
    text: '#17202A',
    textMuted: '#52606D',
    primary: '#005FCC',
    onPrimary: '#FFFFFF',
    border: '#D5DBE1',
    danger: '#B42318',
  },
  spacing,
  typography,
  radius,
  touchTarget: 48,
};

export const darkTheme: Theme = {
  dark: true,
  colors: {
    background: '#101418',
    surface: '#191F25',
    text: '#F2F5F7',
    textMuted: '#B7C1CB',
    primary: '#8EC5FF',
    onPrimary: '#082B4D',
    border: '#35404A',
    danger: '#FFB4AB',
  },
  spacing,
  typography,
  radius,
  touchTarget: 48,
};

function channelToLinear(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) {
    throw new Error('Expected a six-digit hex color');
  }

  const [, value] = match;
  if (!value) {
    throw new Error('Expected a six-digit hex color');
  }

  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);

  return 0.2126 * channelToLinear(red) + 0.7152 * channelToLinear(green) + 0.0722 * channelToLinear(blue);
}

export function contrastRatio(foreground: string, background: string): number {
  const foregroundLuminance = relativeLuminance(foreground);
  const backgroundLuminance = relativeLuminance(background);
  const lighter = Math.max(foregroundLuminance, backgroundLuminance);
  const darker = Math.min(foregroundLuminance, backgroundLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}