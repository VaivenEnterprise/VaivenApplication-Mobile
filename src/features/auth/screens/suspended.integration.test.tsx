/// <reference types="node" />
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { render } from '@testing-library/react-native';
import path from 'node:path';
import { Button } from '@/components/ui/Button';
import { SuspendedScreen } from '@/features/auth/screens/SuspendedScreen';
import { REFRESH_TOKEN_KEY, SessionProvider } from '@/features/auth/session';
import { useSession } from '@/features/auth/useSession';
import { es } from '@/i18n/es-MX';
import { getAccessToken, resetAuthInterceptor } from '@/lib/api/authInterceptor';
import { failure, fakeTokens, installFakeApi, installMemorySecureStore, ok } from '@/test/fakeApi';

// Spec 003 RF-10 de punta a punta: una sesión guardada de una cuenta suspendida.

jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
  configResult: { ok: true, config: { apiBaseUrl: 'http://api.test', appEnv: 'development' } },
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.setTimeout(60_000);

const APP_DIR = path.resolve(__dirname, '../../../app');
const t = es.auth.suspended;

beforeEach(() => resetAuthInterceptor());
afterEach(() => jest.restoreAllMocks());

describe('cuenta suspendida de punta a punta', () => {
  it('muestra la suspensión, borra la sesión guardada y permite salir del aviso', async () => {
    const store = installMemorySecureStore({ [REFRESH_TOKEN_KEY]: 'refresco-viejo' });
    installFakeApi({
      'POST /auth/refresh': () => ok({ tokens: fakeTokens(2) }),
      'GET /me': () =>
        failure(403, 'forbidden', [{ field: 'suspendedUntil', issue: '2026-12-15T12:00:00Z' }]),
    });
    await renderRouter(APP_DIR, { initialUrl: '/' });
    expect(await screen.findByRole('header', { name: t.title })).toBeTruthy();
    expect(screen.queryByRole('tab')).toBeNull();
    await waitFor(() => expect(store.has(REFRESH_TOKEN_KEY)).toBe(false));
    expect(getAccessToken()).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: t.action }));
    await waitFor(() => expect(screen.queryByRole('header', { name: t.title })).toBeNull());
  });
});

function Gate() {
  const { suspension, signIn, dismissSuspension } = useSession();
  return suspension === null ? (
    <Button
      label="entrar"
      onPress={() =>
        void signIn({ email: 'ana@example.com', password: 'x' }).catch(() => undefined)
      }
    />
  ) : (
    <SuspendedScreen until={suspension.until} onDismiss={dismissSuspension} />
  );
}

describe('cuenta suspendida al iniciar sesión, con la sesión real', () => {
  it('muestra hasta cuándo, no guarda tokens y al aceptar vuelve atrás', async () => {
    const store = installMemorySecureStore();
    installFakeApi({
      'POST /auth/login': () =>
        failure(403, 'forbidden', [{ field: 'suspendedUntil', issue: '2026-12-15T12:00:00Z' }]),
    });
    await render(
      <QueryClientProvider client={new QueryClient()}>
        <SessionProvider>
          <Gate />
        </SessionProvider>
      </QueryClientProvider>,
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'entrar' }));
    expect(await screen.findByText(new RegExp(t.untilPrefix))).toBeTruthy();
    expect(store.has(REFRESH_TOKEN_KEY)).toBe(false);
    expect(getAccessToken()).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: t.action }));
    expect(await screen.findByRole('button', { name: 'entrar' })).toBeTruthy();
  });
});
