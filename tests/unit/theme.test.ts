import { contrastRatio, darkTheme, lightTheme } from '@/shared/theme/tokens';

describe('theme tokens', () => {
  it.each([lightTheme, darkTheme])('keeps labels readable on their actual surfaces', ({ colors, glass }) => {
    const pairs = [
      [colors.accentText, colors.surface],
      [colors.onPrimary, colors === lightTheme.colors ? colors.primaryPressed : colors.primary],
      [colors.textMuted, colors.disabled],
      [colors.textMuted, colors.map],
      [colors.textMuted, colors.surface],
      [colors.successText, colors.surface],
      [colors.dangerText, colors.surface],
    ] as const;
    for (const [foreground, background] of pairs) {
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(glass.minTextContrast);
    }
  });

  it('keeps driving surfaces more opaque and preserves the brand palette', () => {
    for (const { colors, glass } of [lightTheme, darkTheme]) {
      expect(glass.drivingOpacity).toBeGreaterThan(glass.opacity);
      expect(colors.primary).toBe(darkTheme.colors === colors ? '#4C8DFF' : '#0878FF');
      expect(colors.familiar).toBe('#16B981');
      expect(colors.newRoad).toBe('#F5B942');
      expect(colors.alert).toBe('#EF4444');
    }
  });

  it('provides distinct light and dark surfaces', () => {
    expect(lightTheme.colors.background).not.toBe(darkTheme.colors.background);
    expect(lightTheme.colors.text).not.toBe(darkTheme.colors.text);
  });

  it('provides accessible primary text contrast in both schemes', () => {
    expect(contrastRatio(lightTheme.colors.text, lightTheme.colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkTheme.colors.text, darkTheme.colors.background)).toBeGreaterThanOrEqual(4.5);
  });

  it('provides Android-sized touch targets and the shared spacing scale', () => {
    expect(lightTheme.touchTarget).toBeGreaterThanOrEqual(48);
    expect(darkTheme.touchTarget).toBeGreaterThanOrEqual(48);
    expect(lightTheme.spacing).toEqual([4, 8, 12, 16, 20, 24, 32]);
    expect(darkTheme.spacing).toEqual([4, 8, 12, 16, 20, 24, 32]);
  });

  it('rejects malformed colors instead of returning a false contrast result', () => {
    expect(() => contrastRatio('white', '#FFFFFF')).toThrow('Expected a six-digit hex color');
  });
});
