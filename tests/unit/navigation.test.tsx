import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { messages, tabs } from '@/shared/strings';

describe('foundation navigation', () => {
  it('opens every Thai tab and returns to Home', async () => {
    const router = await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen.getByText('RoadMind')).toBeTruthy();
    expect(screen.getByText('เพื่อนร่วมทางสำหรับคนขับรถ')).toBeTruthy();

    for (const name of ['drive', 'routes', 'history', 'profile'] as const) {
      await fireEvent.press(screen.getByRole('button', { name: tabs[name].title }));
      await waitFor(() => expect(router.getPathname()).toBe('/' + name));
      expect(screen.getByText(messages.preview, { exact: false })).toBeTruthy();
    }
    await fireEvent.press(screen.getByRole('button', { name: tabs.index.title }));
    await waitFor(() => expect(router.getPathname()).toBe('/'));
  }, 20000);

  it('opens the driving tab from the simulated dashboard', async () => {
    const router = await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(screen.getByRole('button', { name: 'เริ่มขับรถ' }));
    expect(router.getPathname()).toBe('/drive');
    await fireEvent.press(screen.getByRole('button', { name: 'หยุดชั่วคราว' }));
    expect(screen.getByText('0')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'ขับต่อ' }));
    expect(screen.getByText('62')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'จบการเดินทาง' }));
    await waitFor(() => expect(router.getPathname()).toBe('/trip-summary'));
    await fireEvent.press(screen.getByRole('button', { name: 'ดูรายละเอียดการเดินทาง' }));
    await waitFor(() => expect(router.getPathname()).toBe('/trip-detail'));
    await fireEvent.press(screen.getByRole('button', { name: 'ดูเส้นทางย้อนหลัง' }));
    await waitFor(() => expect(router.getPathname()).toBe('/trip-replay'));
    await fireEvent.press(screen.getByRole('button', { name: '2x' }));
    await fireEvent.press(screen.getByRole('button', { name: '+15 วินาที' }));
    expect(screen.getByText('00:15')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'รีเซ็ต' }));
    expect(screen.getByText('00:00')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: tabs.drive.title }));
    await waitFor(() => expect(router.getPathname()).toBe('/drive'));
    expect(screen.getByRole('button', { name: 'จบการเดินทาง', disabled: true })).toBeTruthy();
  });

  it('shares trip controls across Drive and Active Trip', async () => {
    const router = await renderRouter('./src/app', { initialUrl: '/drive' });
    await fireEvent.press(screen.getByRole('button', { name: 'ดูการเดินทางปัจจุบัน' }));
    await waitFor(() => expect(router.getPathname()).toBe('/active-trip'));
    await fireEvent.press(screen.getByRole('button', { name: 'หยุดชั่วคราว' }));
    expect(screen.getByText('0')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'ย้อนกลับ' }));
    await waitFor(() => expect(router.getPathname()).toBe('/drive'));
    expect(screen.getByRole('button', { name: 'ขับต่อ' })).toBeTruthy();
  });
});
