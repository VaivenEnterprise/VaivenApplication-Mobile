import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PasswordResetScreen } from '@/features/account-email/screens/PasswordResetScreen';
import { es } from '@/i18n/es-MX';
import { routes } from '@/lib/routes';
import { failure, installFakeApi } from '@/test/fakeApi';

const mockBack = jest.fn();
const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack, push: jest.fn(), replace: mockReplace }),
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
jest.setTimeout(30_000);

const t = es.accountEmail.reset;
const accepted = () => ({ status: 202 });

async function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={client}>
      <PasswordResetScreen />
    </QueryClientProvider>,
  );
}

async function requestFor(email: string) {
  await fireEvent.changeText(screen.getByLabelText(t.email), email);
  await fireEvent.press(screen.getByRole('button', { name: t.send }));
}

async function fillCode(code: string, password: string, confirm = password) {
  await fireEvent.changeText(screen.getByLabelText(t.code), code);
  await fireEvent.changeText(screen.getByLabelText(t.newPassword), password);
  await fireEvent.changeText(screen.getByLabelText(t.confirm), confirm);
  await fireEvent.press(screen.getByRole('button', { name: t.submit }));
}

beforeEach(() => {
  mockBack.mockReset();
  mockReplace.mockReset();
});
afterEach(() => jest.restoreAllMocks());

describe('PasswordResetScreen (spec 022)', () => {
  it('pide el código con el mensaje genérico y pasa al segundo paso (CA-03)', async () => {
    const { calls } = installFakeApi({ 'POST /auth/password-reset/request': accepted });
    await mount();
    await requestFor('  ana@example.com ');
    expect(await screen.findByText(t.sent)).toBeTruthy();
    expect(calls[0]?.body).toEqual({ email: 'ana@example.com' });
    expect(calls[0]?.authorization).toBeUndefined();
    expect(screen.getByLabelText(t.code)).toBeTruthy();
  });

  it('valida el correo localmente', async () => {
    const { calls } = installFakeApi({});
    await mount();
    await requestFor('no-es-correo');
    expect(await screen.findByText(es.auth.validation.emailInvalid)).toBeTruthy();
    expect(calls).toHaveLength(0);
  });

  it('cambia la contraseña y lleva a «Inicia sesión» sin sesión (CA-05)', async () => {
    const { calls } = installFakeApi({
      'POST /auth/password-reset/request': accepted,
      'POST /auth/password-reset/confirm': () => ({ status: 204 }),
    });
    await mount();
    await requestFor('ana@example.com');
    await screen.findByText(t.sent);
    await fillCode('0000 0001', 'una-nueva-larga');
    expect(await screen.findByText(t.done)).toBeTruthy();
    expect(calls[1]?.body).toEqual({
      email: 'ana@example.com',
      code: '00000001',
      newPassword: 'una-nueva-larga',
    });
    await fireEvent.press(screen.getByRole('button', { name: es.auth.login.submit }));
    expect(mockReplace).toHaveBeenCalledWith(routes.login);
  });

  it('contraseñas distintas no llegan al servidor', async () => {
    const { calls } = installFakeApi({ 'POST /auth/password-reset/request': accepted });
    await mount();
    await requestFor('ana@example.com');
    await screen.findByText(t.sent);
    await fillCode('12345678', 'una-nueva-larga', 'otra-distinta');
    expect(await screen.findByText(es.auth.validation.confirmMismatch)).toBeTruthy();
    expect(calls).toHaveLength(1);
  });

  it('un código rechazado lo explica y conserva lo escrito (CA-04)', async () => {
    installFakeApi({
      'POST /auth/password-reset/request': accepted,
      'POST /auth/password-reset/confirm': () => failure(400, 'validation_failed'),
    });
    await mount();
    await requestFor('ana@example.com');
    await screen.findByText(t.sent);
    await fillCode('12345678', 'una-nueva-larga');
    expect(await screen.findByText(es.accountEmail.errors.invalidCode)).toBeTruthy();
    expect(screen.getByLabelText(t.code).props.value).toBe('12345678');
    expect(screen.queryByText(t.done)).toBeNull();
  });

  it('con la función desactivada (503) lo explica y se queda en el correo (CA-06)', async () => {
    installFakeApi({
      'POST /auth/password-reset/request': () => failure(503, 'service_unavailable'),
    });
    await mount();
    await requestFor('ana@example.com');
    expect(await screen.findByText(es.accountEmail.errors.unavailable)).toBeTruthy();
    expect(screen.queryByLabelText(t.code)).toBeNull();
  });

  it('el 429 muestra el mensaje de demasiados intentos', async () => {
    installFakeApi({ 'POST /auth/password-reset/request': () => failure(429, 'rate_limited') });
    await mount();
    await requestFor('ana@example.com');
    expect(await screen.findByText(es.auth.formErrors.rateLimited)).toBeTruthy();
  });

  it('«Reenviar código» empieza deshabilitado (CA-07) y «Usar otro correo» regresa', async () => {
    installFakeApi({ 'POST /auth/password-reset/request': accepted });
    await mount();
    await requestFor('ana@example.com');
    await screen.findByText(t.sent);
    const waiting = `${es.accountEmail.resendInLead} 60 ${es.accountEmail.seconds}`;
    expect(screen.getByRole('button', { name: waiting })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: t.changeEmail }));
    expect(screen.getByLabelText(t.email)).toBeTruthy();
  });

  it('«Volver» regresa a «Inicia sesión»', async () => {
    installFakeApi({});
    await mount();
    await fireEvent.press(screen.getByRole('button', { name: es.common.back }));
    expect(mockBack).toHaveBeenCalledTimes(1);
  });
});
