import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';
import { PublicProfileScreen } from '@/features/profile/screens/PublicProfileScreen';
import { fakeUser, installFakeApi, ok } from '@/test/fakeApi';

// Spec 021-T038: seguridad del perfil propio y del público.
const mockSignOut = jest.fn();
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
    signOut: mockSignOut,
    setUser: jest.fn(),
  }),
}));

jest.setTimeout(30_000);
const clients: QueryClient[] = [];

afterEach(async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  clients.splice(0).forEach((c) => c.clear());
  jest.restoreAllMocks();
});

async function show(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  clients.push(client);
  await render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
  await waitFor(() => expect(client.isFetching()).toBe(0));
}

describe('Perfil (seguridad)', () => {
  it('Perfil propio: abrirlo solo lee; no borra la cuenta ni cierra la sesión', async () => {
    const api = installFakeApi({ 'GET /me': () => ok(fakeUser) });
    await show(<ProfileScreen />);
    expect(api.calls.filter((c) => c.method !== 'GET')).toHaveLength(0);
    expect(mockSignOut).not.toHaveBeenCalled();
    expect(screen.queryByText(/access-|refresh-/)).toBeNull();
  });

  it('Perfil público: aunque el servidor mande contacto, no se muestra', async () => {
    installFakeApi({
      'GET /users/abc': () =>
        ok({
          id: 'abc',
          displayName: 'Beto Ruiz',
          ratingAverage: 4.5,
          ratingCount: 18,
          memberSince: '2026-09-15T18:00:00Z',
          email: 'beto@privado.example',
          phone: '+52 55 1234 5678',
        }),
    });
    await show(<PublicProfileScreen id="abc" />);
    expect(await screen.findByRole('header', { name: 'Beto Ruiz' })).toBeTruthy();
    expect(screen.queryByText(/beto@privado|1234 5678/)).toBeNull();
  });
});
