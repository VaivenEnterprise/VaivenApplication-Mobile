import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';
import { HomeScreen } from '@/features/home/screens/HomeScreen';
import { installFakeApi, ok } from '@/test/fakeApi';

// Spec 021-T038: seguridad del inicio.
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }),
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
jest.mock('@/features/auth/useSession', () => ({
  useSession: () => ({
    status: 'signedIn',
    user: { ...jest.requireActual('@/test/fakeApi').fakeUser },
    setUser: jest.fn(),
    signOut: jest.fn(),
  }),
}));

jest.setTimeout(30_000);
afterEach(() => jest.restoreAllMocks());

describe('HomeScreen (seguridad)', () => {
  it('no pinta coordenadas ni contacto de quien publica', async () => {
    installFakeApi({
      'GET /items': () =>
        ok({
          items: [
            {
              id: 'i1',
              title: 'Taladro',
              category: 'herramientas',
              modality: 'rent',
              pricePerDayCents: 9000,
              zone: 'Centro',
              approxLocation: { lat: 19.4326077, lng: -99.133208 },
              distanceKm: 1,
              thumbUrl: null,
              photoCount: 1,
              owner: { id: 'o', displayName: 'Luis', email: 'luis@privado.example' },
              createdAt: '2026-11-01T00:00:00Z',
            },
          ],
          nextCursor: null,
        }),
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await render(
      <QueryClientProvider client={client}>
        <HomeScreen />
      </QueryClientProvider>,
    );
    expect((await screen.findAllByText(/Taladro/)).length).toBeGreaterThan(0);
    expect(screen.queryByText(/19\.43|-99\.13/)).toBeNull();
    expect(screen.queryByText(/luis@privado\.example/)).toBeNull();
  });
});
