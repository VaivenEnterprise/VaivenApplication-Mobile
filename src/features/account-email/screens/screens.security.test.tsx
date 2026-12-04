import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { CheckEmailScreen } from '@/features/account-email/screens/CheckEmailScreen';
import { EmailVerificationScreen } from '@/features/account-email/screens/EmailVerificationScreen';
import { PasswordResetScreen } from '@/features/account-email/screens/PasswordResetScreen';
import { es } from '@/i18n/es-MX';
import { installFakeApi } from '@/test/fakeApi';
import { INTERNAL, leakyFailure } from '@/test/fakeLeak';

// Spec 021-T038: seguridad de las pantallas de correo de cuenta.
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn(), push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn() }),
  Redirect: () => null,
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
const mockCapture = jest.fn();
jest.mock('@/features/auth/screenCapture', () => ({ useSensitiveScreen: () => mockCapture() }));
jest.mock('@/features/auth/useSession', () => ({
  useSession: () => ({
    unverifiedEmail: 'ana@example.com',
    user: { ...jest.requireActual('@/test/fakeApi').fakeUser },
    pendingVerification: null,
    finishSignUp: jest.fn(),
  }),
}));

jest.setTimeout(30_000);

beforeEach(() => mockCapture.mockClear());
afterEach(() => jest.restoreAllMocks());

function show(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe('Correo de cuenta (seguridad)', () => {
  it('«Revisa tu correo» no reenvía solo al abrirse', async () => {
    const api = installFakeApi({});
    await show(<CheckEmailScreen />);
    expect(screen.getByText(es.accountEmail.link.title)).toBeTruthy();
    expect(api.calls).toHaveLength(0);
  });

  it('Confirmar correo es pantalla sensible y no manda nada con un código vacío', async () => {
    const api = installFakeApi({});
    await show(<EmailVerificationScreen />);
    expect(mockCapture).toHaveBeenCalled();
    expect(api.calls).toHaveLength(0);
  });

  it('Recuperar contraseña: la petición es pública y un fallo no muestra detalles internos', async () => {
    const api = installFakeApi({ 'POST /auth/password-reset/request': () => leakyFailure() });
    await show(<PasswordResetScreen />);
    expect(mockCapture).toHaveBeenCalled();
    await fireEvent.changeText(
      screen.getByLabelText(es.accountEmail.reset.email),
      'ana@example.com',
    );
    await fireEvent.press(screen.getByRole('button', { name: es.accountEmail.reset.send }));
    await waitFor(() => expect(api.calls).toHaveLength(1));
    expect(api.calls[0]?.authorization).toBeUndefined();
    expect(api.calls[0]?.query).toBe('');
    await waitFor(() => expect(screen.queryByText(es.accountEmail.reset.sent)).toBeNull());
    expect(screen.queryByText(new RegExp(INTERNAL))).toBeNull();
  });
});
