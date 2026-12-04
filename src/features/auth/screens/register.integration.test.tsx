/// <reference types="node" />
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import path from 'node:path';
import { REFRESH_TOKEN_KEY } from '@/features/auth/session';
import { es } from '@/i18n/es-MX';
import { getAccessToken, resetAuthInterceptor } from '@/lib/api/authInterceptor';
import { failure, installFakeApi, installMemorySecureStore } from '@/test/fakeApi';

// Spec 021-T038: la pantalla de registro con el árbol real de rutas cuando el alta falla.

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
const register = es.auth.register;

beforeEach(() => resetAuthInterceptor());
afterEach(() => jest.restoreAllMocks());

async function fillAndSubmit() {
  await fireEvent.changeText(await screen.findByLabelText(register.name), 'Ana López');
  await fireEvent.changeText(screen.getByLabelText(register.email), 'ana@example.com');
  await fireEvent.changeText(screen.getByLabelText(register.password), 'secreto123');
  await fireEvent.changeText(screen.getByLabelText(register.confirm), 'secreto123');
  await fireEvent.press(screen.getByRole('checkbox', { name: register.adult }));
  await fireEvent.press(screen.getByRole('checkbox', { name: /Acepto los/ }));
  await fireEvent.press(screen.getByRole('button', { name: register.submit }));
}

describe('registro de punta a punta cuando el servidor lo rechaza', () => {
  it.each([
    ['el correo ya existe', 409, 'conflict'],
    ['el servidor falla', 500, 'internal_error'],
  ])('si %s, sigue en registro sin guardar ninguna sesión', async (_caso, status, code) => {
    const store = installMemorySecureStore();
    const api = installFakeApi({ 'POST /auth/register': () => failure(status, code) });
    await renderRouter(APP_DIR, { initialUrl: '/register' });
    await fillAndSubmit();
    await waitFor(() =>
      expect(api.calls.filter((c) => c.path === '/auth/register')).toHaveLength(1),
    );
    await waitFor(() =>
      expect(screen.getByRole('button', { name: register.submit })).toBeEnabled(),
    );
    expect(screen).toHavePathname('/register');
    expect(screen.queryByRole('tab')).toBeNull();
    expect(store.has(REFRESH_TOKEN_KEY)).toBe(false);
    expect(getAccessToken()).toBeNull();
  });
});
