import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { RestoringScreen } from '@/features/auth/screens/RestoringScreen';
import { REFRESH_TOKEN_KEY, SessionProvider } from '@/features/auth/session';
import { useSession } from '@/features/auth/useSession';
import { es } from '@/i18n/es-MX';
import { resetAuthInterceptor } from '@/lib/api/authInterceptor';
import { fakeTokens, fakeUser, installFakeApi, installMemorySecureStore, ok } from '@/test/fakeApi';

// Spec 021-T038: la pantalla de restauración con el proveedor de sesión real.
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.setTimeout(60_000);

beforeEach(() => resetAuthInterceptor());
afterEach(() => jest.restoreAllMocks());

function Gate() {
  const { status } = useSession();
  return status === 'loading' ? <RestoringScreen /> : <Text>{`estado:${status}`}</Text>;
}

describe('restauración de sesión con su pantalla', () => {
  it('sin red conserva la sesión guardada y entra al reintentar', async () => {
    const store = installMemorySecureStore({ [REFRESH_TOKEN_KEY]: 'refresh-1' });
    let online = false;
    installFakeApi({
      'GET /me': () => ok(fakeUser),
      'POST /auth/refresh': () => {
        if (!online) throw new TypeError('Network request failed');
        return ok({ tokens: fakeTokens(2) });
      },
    });
    await render(
      <QueryClientProvider client={new QueryClient()}>
        <SessionProvider>
          <Gate />
        </SessionProvider>
      </QueryClientProvider>,
    );
    expect(await screen.findByText(es.auth.restoreOffline.title)).toBeTruthy();
    expect(store.get(REFRESH_TOKEN_KEY)).toBe('refresh-1');
    online = true;
    await fireEvent.press(screen.getByRole('button', { name: es.common.retry }));
    await waitFor(() => expect(screen.getByText(/estado:signedIn/)).toBeTruthy());
    expect(store.get(REFRESH_TOKEN_KEY)).toBe('refresh-2');
  });
});
