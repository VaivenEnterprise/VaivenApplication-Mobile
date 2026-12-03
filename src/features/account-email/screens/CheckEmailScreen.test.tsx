import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { CheckEmailScreen } from '@/features/account-email/screens/CheckEmailScreen';
import { es } from '@/i18n/es-MX';
import { ApiError } from '@/lib/api/errors';
import { routes } from '@/lib/routes';

const mockDismissTo = jest.fn();
const mockResend = jest.fn();
let mockEmail: string | null = 'ana@example.com';

jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    useRouter: () => ({ dismissTo: mockDismissTo }),
    Redirect: ({ href }: { href: string }) => <Text>{`redirect:${href}`}</Text>,
  };
});
jest.mock('@/features/auth/useSession', () => ({
  useSession: () => ({ unverifiedEmail: mockEmail }),
}));
jest.mock('@/features/auth/screenCapture', () => ({ useSensitiveScreen: jest.fn() }));
jest.mock('@/features/account-email/hooks', () => ({
  useResendVerificationEmail: () => ({ mutateAsync: mockResend, isPending: false }),
}));

const t = es.accountEmail.link;
const waiting = (seconds: number) => `${t.resendInLead} ${seconds} ${es.accountEmail.seconds}`;

async function wait(seconds: number) {
  for (let i = 0; i < seconds; i += 1) {
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
  }
}

beforeEach(() => {
  jest.useFakeTimers();
  mockEmail = 'ana@example.com';
  mockDismissTo.mockReset();
  mockResend.mockReset();
  mockResend.mockResolvedValue(undefined);
});
afterEach(() => jest.useRealTimers());

describe('CheckEmailScreen (spec 023)', () => {
  it('dice a qué correo se envió el enlace y no reenvía solo (el servidor ya lo mandó)', async () => {
    await render(<CheckEmailScreen />);
    expect(screen.getByText(t.title)).toBeTruthy();
    expect(screen.getByText(/ana@example\.com/)).toBeTruthy();
    expect(mockResend).not.toHaveBeenCalled();
  });

  it('«Ir a iniciar sesión» y «Volver» llevan al login', async () => {
    await render(<CheckEmailScreen />);
    await fireEvent.press(screen.getByRole('button', { name: t.toLogin }));
    await fireEvent.press(screen.getByRole('button', { name: es.common.back }));
    expect(mockDismissTo.mock.calls).toEqual([[routes.login], [routes.login]]);
  });

  it('permite reenviar pasada la espera de 60 s y confirma el envío (CA-04)', async () => {
    await render(<CheckEmailScreen />);
    expect(screen.getByRole('button', { name: waiting(60) })).toBeDisabled();
    await wait(60);
    await fireEvent.press(screen.getByRole('button', { name: t.resend }));
    expect(mockResend).toHaveBeenCalledWith('ana@example.com');
    expect(screen.getByText(t.resent)).toBeTruthy();
    expect(screen.getByRole('button', { name: waiting(60) })).toBeDisabled();
  });

  it('si el reenvío falla muestra un mensaje propio', async () => {
    mockResend.mockRejectedValue(new ApiError('rate_limited', 'x', 429, 'r1'));
    await render(<CheckEmailScreen />);
    await wait(60);
    await fireEvent.press(screen.getByRole('button', { name: t.resend }));
    expect(screen.getByText(es.auth.formErrors.rateLimited)).toBeTruthy();
    expect(screen.queryByText(t.resent)).toBeNull();
  });

  it('sin correo pendiente redirige al login', async () => {
    mockEmail = null;
    await render(<CheckEmailScreen />);
    expect(screen.getByText(`redirect:${routes.login}`)).toBeTruthy();
  });
});
