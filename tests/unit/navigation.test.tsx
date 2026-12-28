import { renderRouter, screen } from 'expo-router/testing-library';

describe('foundation navigation', () => {
  it('renders RoadMind and all five primary destinations from the root route', async () => {
    const router = await renderRouter('./src/app', { initialUrl: '/' });

    expect(router.getPathname()).toBe('/');
    expect(screen.getByText('RoadMind')).toBeTruthy();
    expect(screen.getByText('Foundation ready')).toBeTruthy();

    for (const label of ['Home', 'Drive', 'Routes', 'History', 'Profile']) {
      expect(screen.getByRole('button', { name: label })).toBeTruthy();
    }
  });

  it.each([
    ['/drive', 'Drive', 'Real-time driving tools arrive in a later phase.'],
    ['/routes', 'Routes', 'Route planning arrives in a later phase.'],
    ['/history', 'History', 'Trip history arrives in a later phase.'],
    ['/profile', 'Profile', 'Driving preferences arrive in a later phase.'],
  ])('renders the honest placeholder for %s', async (path, title, description) => {
    const router = await renderRouter('./src/app', { initialUrl: path });

    expect(router.getPathname()).toBe(path);
    expect(screen.getByText(description)).toBeTruthy();
    expect(screen.getByRole('button', { name: title })).toBeTruthy();
  });
});