import { renderHook } from '@testing-library/react-native';
import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme } from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/useAppTheme';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  default: jest.fn(),
}));

const mockedUseColorScheme = useColorScheme as jest.MockedFunction<typeof useColorScheme>;

describe('useAppTheme', () => {
  it('selects dark tokens when the system is dark', async () => {
    mockedUseColorScheme.mockReturnValue('dark');

    const { result } = await renderHook(() => useAppTheme());

    expect(result.current).toBe(darkTheme);
  });

  it('selects light tokens for light and unavailable system schemes', async () => {
    mockedUseColorScheme.mockReturnValue('light');
    const light = await renderHook(() => useAppTheme());
    expect(light.result.current).toBe(lightTheme);

    mockedUseColorScheme.mockReturnValue(null);
    const unavailable = await renderHook(() => useAppTheme());
    expect(unavailable.result.current).toBe(lightTheme);
  });
});