import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { ExploreScreen } from '@/features/search/screens/ExploreScreen';
import { es } from '@/i18n/es-MX';
import { installFakeApi, ok } from '@/test/fakeApi';
import { fakeCategories } from '@/test/fakeItems';
import { INTERNAL, leakyFailure } from '@/test/fakeLeak';

// Spec 021-T038: seguridad de la exploración.
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useNavigation: () => ({ setParams: jest.fn() }),
  useLocalSearchParams: () => mockParams,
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

beforeEach(() => {
  mockParams = {};
  jest
    .mocked(Location.getForegroundPermissionsAsync)
    .mockResolvedValue({ granted: false, canAskAgain: true, status: 'undetermined' } as never);
});
afterEach(() => jest.restoreAllMocks());

function show() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ExploreScreen />
    </QueryClientProvider>,
  );
}

describe('ExploreScreen (seguridad)', () => {
  it('sin que la persona lo pida no solicita la ubicación ni envía coordenadas', async () => {
    const api = installFakeApi({
      'GET /items': () => ok({ items: [], nextCursor: null }),
      'GET /categories': () => ok(fakeCategories),
    });
    await show();
    await waitFor(() => expect(api.calls.some((c) => c.path === '/items')).toBe(true));
    expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
    expect(api.calls.some((c) => /(^|&)(lat|lng)=/.test(c.query))).toBe(false);
  });

  it('parámetros manipulados en el enlace no añaden parámetros ajenos a la consulta', async () => {
    mockParams = { q: 'escalera&role=admin', category: '../../admin', ownerId: 'x' };
    const api = installFakeApi({
      'GET /items': () => ok({ items: [], nextCursor: null }),
      'GET /categories': () => ok(fakeCategories),
    });
    await show();
    await waitFor(() => expect(api.calls.some((c) => c.path === '/items')).toBe(true));
    for (const call of api.calls.filter((c) => c.path === '/items')) {
      const query = new URLSearchParams(call.query);
      expect(query.has('role')).toBe(false);
      expect(query.has('ownerId')).toBe(false);
    }
  });

  it('un fallo del servidor no muestra sus detalles internos', async () => {
    installFakeApi({
      'GET /items': () => leakyFailure(),
      'GET /categories': () => ok(fakeCategories),
    });
    await show();
    expect(await screen.findByText(es.errors.internal_error)).toBeTruthy();
    expect(screen.queryByText(new RegExp(INTERNAL))).toBeNull();
  });
});
