import { fireEvent, render, screen } from '@testing-library/react-native';
import { EmailVerificationRow } from '@/features/account-email/components/EmailVerificationRow';
import type { User } from '@/features/auth/schemas';
import { es } from '@/i18n/es-MX';
import { routes } from '@/lib/routes';
import { fakeUser } from '@/test/fakeApi';

const mockPush = jest.fn();
let mockUser: User | null = fakeUser;

jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/features/auth/useSession', () => ({ useSession: () => ({ user: mockUser }) }));

const t = es.accountEmail.row;

beforeEach(() => {
  mockPush.mockReset();
  mockUser = fakeUser;
});

describe('EmailVerificationRow (spec 022 RF-01)', () => {
  it('sin `emailVerifiedAt` dice «Sin confirmar» y abre la confirmación', async () => {
    await render(<EmailVerificationRow />);
    expect(screen.getByText(t.unverified)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: t.title }));
    expect(mockPush).toHaveBeenCalledWith(routes.verifyEmail);
  });

  it('con `emailVerifiedAt` dice «Confirmado» y no es pulsable', async () => {
    mockUser = { ...fakeUser, emailVerifiedAt: '2026-11-30T12:00:00Z' };
    await render(<EmailVerificationRow />);
    expect(screen.getByText(t.verified)).toBeTruthy();
    expect(screen.queryByRole('button', { name: t.title })).toBeNull();
  });

  it('sin usuario no muestra nada', async () => {
    mockUser = null;
    await render(<EmailVerificationRow />);
    expect(screen.queryByText(t.title)).toBeNull();
  });
});
