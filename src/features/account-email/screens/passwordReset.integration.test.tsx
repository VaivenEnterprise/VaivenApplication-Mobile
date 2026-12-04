/// <reference types="node" />
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import path from 'node:path';
import { REFRESH_TOKEN_KEY } from '@/features/auth/session';
import { es } from '@/i18n/es-MX';
import { getAccessToken, resetAuthInterceptor } from '@/lib/api/authInterceptor';
import { installFakeApi, installMemorySecureStore } from '@/test/fakeApi';

// Spec 021-T038: recuperar la contraseña con el árbol real de rutas.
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
const t = es.accountEmail.reset;

beforeEach(() => resetAuthInterceptor());
afterEach(() => jest.restoreAllMocks());

describe('recuperar contraseña de punta a punta', () => {
  it('pide el código, cambia la contraseña y vuelve al login sin abrir sesión', async () => {
    const store = installMemorySecureStore();
    const api = installFakeApi({
      'POST /auth/password-reset/request': () => ({ status: 202 }),
      'POST /auth/password-reset/confirm': () => ({ status: 204 }),
    });
    await renderRouter(APP_DIR, { initialUrl: '/recuperar' });
    await fireEvent.changeText(await screen.findByLabelText(t.email), 'ana@example.com');
    await fireEvent.press(screen.getByRole('button', { name: t.send }));
    await screen.findByText(t.sent);
    await fireEvent.changeText(screen.getByLabelText(t.code), '00000001');
    await fireEvent.changeText(screen.getByLabelText(t.newPassword), 'una-nueva-larga');
    await fireEvent.changeText(screen.getByLabelText(t.confirm), 'una-nueva-larga');
    await fireEvent.press(screen.getByRole('button', { name: t.submit }));
    await screen.findByText(t.done);
    await fireEvent.press(screen.getByRole('button', { name: es.auth.login.submit }));
    await waitFor(() => expect(screen).toHavePathname('/login'));
    expect(api.calls.map((c) => c.path)).toEqual([
      '/auth/password-reset/request',
      '/auth/password-reset/confirm',
    ]);
    expect(store.has(REFRESH_TOKEN_KEY)).toBe(false);
    expect(getAccessToken()).toBeNull();
  });
});
