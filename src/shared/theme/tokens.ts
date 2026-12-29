export type ThemeColors = {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  primary: string;
  drivingPanel: string;
  drivingText: string;
  primaryPressed: string;
  activeRoute: string;
  unknownRoad: string;
  warning: string;
  surfaceSecondary: string;
  successText: string;
  dangerText: string;
  accentText: string;
  familiar: string;
  newRoad: string;
  alert: string;
  onPrimary: string;
  border: string;
  danger: string;
  success: string;
  map: string;
  disabled: string;
};

export type Theme = {
  dark: boolean;
  colors: ThemeColors;
  spacing: readonly [4, 8, 12, 16, 20, 24, 32];
  typography: {
    title: number;
    display: number;
    card: number;
    body: number;
    heading: number;
    label: number;
  };
  radius: {
    small: number;
    medium: number;
  };
  glass: typeof glass;
  touchTarget: number;
  iconSize: number;
};

const glass = {
  opacity: 0.94,
  glassLight: 0.92,
  glassDark: 0.94,
  glassElevated: 0.95,
  glassOverlay: 0.92,
  glassNavigation: 0.96,
  glassBottomSheet: 0.96,
  glassFallback: 1,
  drivingOpacity: 0.98,
  blurIntensity: 36,
  darkBlurTint: 0.78,
  borderOpacity: 1,
  borderWidth: 1,
  cardRadius: 18,
  sheetRadius: 26,
  navigationRadius: 32,
  elevation: 2,
  shadow: { shadowColor: '#0B111B', shadowOpacity: 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  minTextContrast: 4.5,
} as const;

const accents = {
  primary: '#0878FF',
  drivingPanel: '#243749',
  drivingText: '#FFFFFF',
  primaryPressed: '#0065DC',
  activeRoute: '#0878FF',
  unknownRoad: '#94A3B8',
  warning: '#F59E0B',
  success: '#16B981',
  danger: '#EF4444',
  familiar: '#16B981',
  newRoad: '#F5B942',
  alert: '#EF4444',
  onPrimary: '#FFFFFF',
} as const;

const spacing = [4, 8, 12, 16, 20, 24, 32] as const;
const typography = { title: 26, heading: 19, card: 17, body: 15, label: 13, display: 36 } as const;
const radius = { small: 8, medium: 20 } as const;

export const lightTheme: Theme = {
  dark: false,
  colors: {
    background: '#F5F7FA',
    surface: '#FFFFFF',
    text: '#101828',
    textMuted: '#586478',
    ...accents,
    accentText: '#005FD4',
    border: '#E2E8F0',
    dangerText: '#B42318',
    successText: '#006B55',
    map: '#E4E9E8',
    surfaceSecondary: '#EDF2F7',
    disabled: '#F5F7FA',
  },
  spacing,
  typography,
  radius,
  glass,
  touchTarget: 48,
  iconSize: 24,
};

export const darkTheme: Theme = {
  dark: true,
  colors: {
    background: '#0B111B',
    surface: '#151E2B',
    text: '#F8FAFC',
    textMuted: '#A0AEC0',
    ...accents,
    primary: '#4C8DFF',
    onPrimary: '#0B111B',
    accentText: '#79ADFF',
    border: '#2D3748',
    dangerText: '#FFB4AB',
    successText: '#72DABD',
    map: '#202B39',
    surfaceSecondary: '#1D2939',
    disabled: '#202B39',
  },
  spacing,
  typography,
  radius,
  glass,
  touchTarget: 48,
  iconSize: 24,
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

