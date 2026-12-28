import { contrastRatio, darkTheme, lightTheme } from '@/shared/theme/tokens';

describe('theme tokens', () => {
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
    expect(lightTheme.spacing).toEqual([4, 8, 12, 16, 24, 32]);
    expect(darkTheme.spacing).toEqual([4, 8, 12, 16, 24, 32]);
  });

  it('rejects malformed colors instead of returning a false contrast result', () => {
    expect(() => contrastRatio('white', '#FFFFFF')).toThrow('Expected a six-digit hex color');
  });
});