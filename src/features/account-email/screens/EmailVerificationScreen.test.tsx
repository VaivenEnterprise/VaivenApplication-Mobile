import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { EmailVerificationScreen } from '@/features/account-email/screens/EmailVerificationScreen';
import { authKeys } from '@/features/auth/keys';
import { es } from '@/i18n/es-MX';
import { failure, fakeUser, installFakeApi } from '@/test/fakeApi';

const mockBack = jest.fn();
const mockFinishSignUp = jest.fn();
let mockPendingSignUp = false;

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack, push: jest.fn(), replace: jest.fn() }),
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
jest.mock('@/features/auth/useSession', () => {
  const { fakeUser: user } = jest.requireActual<typeof import('@/test/fakeApi')>('@/test/fakeApi');
  return {
    useSession: () => ({
      status: 'signedIn',
      user,
      setUser: jest.fn(),
      pendingVerification: mockPendingSignUp ? user : null,
      finishSignUp: mockFinishSignUp,
    }),
  };
});
jest.setTimeout(30_000);

const t = es.accountEmail.verify;
const accepted = () => ({ status: 202 });

async function mount(flow?: 'signUp') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidate = jest.spyOn(client, 'invalidateQueries');
  await render(
    <QueryClientProvider client={client}>
      <EmailVerificationScreen flow={flow} />
    </QueryClientProvider>,
  );
  return { invalidate };
}

async function sendCode() {
  await fireEvent.press(screen.getByRole('button', { name: t.send }));
  await screen.findByText(t.sent);
}

beforeEach(() => {
  mockBack.mockReset();
  mockFinishSignUp.mockReset();
  mockPendingSignUp = false;
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('EmailVerificationScreen (spec 022)', () => {
  it('muestra el correo de la cuenta y pide el código', async () => {
    const { calls } = installFakeApi({ 'POST /auth/email-verification/request': accepted });
    await mount();
    expect(screen.getByText(`${t.descriptionLead} ${fakeUser.email}.`)).toBeTruthy();
    await sendCode();
    expect(calls).toHaveLength(1);
    expect(screen.getByLabelText(t.code)).toBeTruthy();
  });

  it('confirma el código, refresca /me y vuelve al Perfil (CA-01)', async () => {
    const { calls } = installFakeApi({
      'POST /auth/email-verification/request': accepted,
      'POST /auth/email-verification/confirm': () => ({ status: 204 }),
    });
    const { invalidate } = await mount();
    await sendCode();
    await fireEvent.changeText(screen.getByLabelText(t.code), '0123 4567');
    await fireEvent.press(screen.getByRole('button', { name: t.submit }));
    expect(await screen.findByText(t.done)).toBeTruthy();
    expect(calls[1]?.body).toEqual({ code: '01234567' });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: authKeys.me });
    await waitFor(() => expect(mockBack).toHaveBeenCalledTimes(1));
  });

  it('valida el código localmente sin llamar al servidor', async () => {
    const { calls } = installFakeApi({ 'POST /auth/email-verification/request': accepted });
    await mount();
    await sendCode();
    await fireEvent.changeText(screen.getByLabelText(t.code), '123');
    await fireEvent.press(screen.getByRole('button', { name: t.submit }));
    expect(await screen.findByText(es.accountEmail.validation.codeInvalid)).toBeTruthy();
    expect(calls).toHaveLength(1);
  });

  it('un código rechazado lo explica y conserva lo escrito (CA-04)', async () => {
    installFakeApi({
      'POST /auth/email-verification/request': accepted,
      'POST /auth/email-verification/confirm': () => failure(400, 'validation_failed'),
    });
    await mount();
    await sendCode();
    await fireEvent.changeText(screen.getByLabelText(t.code), '12345678');
    await fireEvent.press(screen.getByRole('button', { name: t.submit }));
    expect(await screen.findByText(es.accountEmail.errors.invalidCode)).toBeTruthy();
    expect(screen.getByLabelText(t.code).props.value).toBe('12345678');
    expect(mockBack).not.toHaveBeenCalled();
  });

  it('con la función desactivada (503) lo explica (CA-06)', async () => {
    installFakeApi({
      'POST /auth/email-verification/request': () => failure(503, 'service_unavailable'),
    });
    await mount();
    await fireEvent.press(screen.getByRole('button', { name: t.send }));
    expect(await screen.findByText(es.accountEmail.errors.unavailable)).toBeTruthy();
    expect(screen.queryByLabelText(t.code)).toBeNull();
  });

  it('«Reenviar código» espera 60 s tras cada envío (CA-07)', async () => {
    const { calls } = installFakeApi({ 'POST /auth/email-verification/request': accepted });
    jest.useFakeTimers();
    await mount();
    await sendCode();
    const waiting = `${es.accountEmail.resendInLead} 60 ${es.accountEmail.seconds}`;
    expect(screen.getByRole('button', { name: waiting })).toBeDisabled();
    for (let i = 0; i < 60; i += 1) {
      await act(async () => {
        jest.advanceTimersByTime(1000);
      });
    }
    const resend = screen.getByRole('button', { name: es.accountEmail.resend });
    expect(resend).not.toBeDisabled();
    jest.useRealTimers();
    await fireEvent.press(resend);
    await waitFor(() => expect(calls).toHaveLength(2));
  });

  it('«Volver» regresa al Perfil', async () => {
    installFakeApi({});
    await mount();
    await fireEvent.press(screen.getByRole('button', { name: es.common.back }));
    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  it('en el registro no ofrece omitir la verificación', async () => {
    mockPendingSignUp = true;
    installFakeApi({ 'POST /auth/email-verification/request': accepted });
    await mount('signUp');
    await screen.findByText(t.sent);
    expect(screen.queryByRole('button', { name: 'Confirmar después' })).toBeNull();
  });
});
