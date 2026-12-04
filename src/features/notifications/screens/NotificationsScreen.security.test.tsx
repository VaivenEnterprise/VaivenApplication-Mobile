import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { NotificationsScreen } from '@/features/notifications/screens/NotificationsScreen';
import { installFakeApi, installMemorySecureStore, ok } from '@/test/fakeApi';
import { fakeNotification, fakeNotificationPage } from '@/test/fakeNotifications';
import { installFakePush } from '@/test/fakePush';

// Spec 021-T038: seguridad del centro de avisos.
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
}));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 4 },
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getExpoPushTokenAsync: jest.fn(),
  setNotificationHandler: jest.fn(),
  addNotificationReceivedListener: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(),
  getLastNotificationResponse: jest.fn(),
  clearLastNotificationResponse: jest.fn(),
}));
jest.mock('expo-device', () => ({ isDevice: true }));
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { extra: { eas: { projectId: 'proj-123' } } } },
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));

jest.setTimeout(30_000);

beforeEach(() => {
  mockPush.mockReset();
  installFakePush({ permission: 'granted' });
  installMemorySecureStore();
});
afterEach(() => jest.restoreAllMocks());

describe('NotificationsScreen (seguridad)', () => {
  it('un aviso con una dirección externa en sus datos no la abre ni navega a ella', async () => {
    const open = jest.spyOn(Linking, 'openURL');
    installFakeApi({
      'GET /me/notifications': () =>
        ok(
          fakeNotificationPage([
            fakeNotification({
              title: 'Aviso raro',
              data: { url: 'https://malicioso.example' } as never,
            }),
          ]),
        ),
      'GET /me/notifications/unread-count': () => ok({ count: 1 }),
      'POST /me/notifications/read': () => ({ status: 204 }),
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    await render(
      <QueryClientProvider client={client}>
        <NotificationsScreen />
      </QueryClientProvider>,
    );
    await fireEvent.press(await screen.findByText('Aviso raro'));
    expect(open).not.toHaveBeenCalled();
    expect(JSON.stringify(mockPush.mock.calls)).not.toContain('malicioso');
  });
});
