import { render, screen } from '@testing-library/react-native';
import Index from '@/app/index';
import type { SessionValue } from '@/features/auth/session';
import { routes } from '@/lib/routes';

// La prueba vive aquí y no en `src/app/`: ahí Expo Router la tomaría como una ruta.
type RootSession = Pick<SessionValue, 'status' | 'signedOutReason' | 'sessionEnded'>;

let mockSession: RootSession;

jest.mock('@/features/auth/useSession', () => ({ useSession: () => mockSession }));
jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return { Redirect: ({ href }: { href: string }) => <Text>{href}</Text> };
});

describe('raíz «/»', () => {
  it.each<[string, RootSession, unknown]>([
    [
      'con sesión va a las pestañas',
      { status: 'signedIn', signedOutReason: null, sessionEnded: false },
      routes.home,
    ],
    [
      'al abrir sin sesión va a las vistas de ejemplo',
      { status: 'signedOut', signedOutReason: null, sessionEnded: false },
      routes.demo,
    ],
    [
      'tras cerrar o vencer la sesión va a inicio de sesión',
      { status: 'signedOut', signedOutReason: null, sessionEnded: true },
      routes.login,
    ],
    [
      'con un aviso pendiente va a inicio de sesión',
      { status: 'signedOut', signedOutReason: 'inactivity', sessionEnded: false },
      routes.login,
    ],
  ])('%s', async (_name, session, destination) => {
    mockSession = session;
    await render(<Index />);
    expect(screen.getByText(String(destination))).toBeTruthy();
  });
});
