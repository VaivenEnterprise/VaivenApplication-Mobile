import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { ProjectScreen } from '@/features/project-guide/screens/ProjectScreen';
import { installFakeApi, ok } from '@/test/fakeApi';

// Spec 021-T038: la guía de proyectos no usa la ubicación sin permiso.
jest.mock('expo-router', () => ({
  useIsFocused: () => true,
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
jest.mock('@/features/auth/useSession', () => ({
  useSession: () => ({
    status: 'signedIn',
    user: { ...jest.requireActual('@/test/fakeApi').fakeUser },
  }),
}));
jest.mock('expo-location', () => ({
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  Accuracy: { Balanced: 3 },
}));

jest.setTimeout(30_000);
afterEach(() => jest.restoreAllMocks());

describe('ProjectScreen (seguridad)', () => {
  it('sin permiso no lee la posición, no lo pide solo y no envía coordenadas', async () => {
    jest
      .mocked(Location.getForegroundPermissionsAsync)
      .mockResolvedValue({ granted: false, canAskAgain: false, status: 'denied' } as never);
    const api = installFakeApi({
      'GET /items': () => ok({ items: [], nextCursor: null }),
      'GET /me/bookings': () => ok({ items: [], nextCursor: null }),
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await render(
      <QueryClientProvider client={client}>
        <ProjectScreen id="colgar-un-cuadro" />
      </QueryClientProvider>,
    );
    await waitFor(() => expect(api.calls.some((c) => c.path === '/items')).toBe(true));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
    expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
    expect(api.calls.some((c) => /(^|&)(lat|lng)=/.test(c.query))).toBe(false);
  });
});
