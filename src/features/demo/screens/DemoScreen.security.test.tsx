import { fireEvent, render, screen } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { DemoScreen } from '@/features/demo/screens/DemoScreen';
import { es } from '@/i18n/es-MX';
import { getAccessToken } from '@/lib/api/authInterceptor';
import { routes } from '@/lib/routes';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const t = es.demo;

afterEach(() => jest.restoreAllMocks());

describe('DemoScreen — seguridad', () => {
  it('S-04 (M3): sin sesión no usa la red, el almacén seguro ni ningún token', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    await render(<DemoScreen />);
    for (const section of Object.values(t.sections)) {
      await fireEvent.press(screen.getByRole('tab', { name: section }));
    }
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(SecureStore.getItemAsync).not.toHaveBeenCalled();
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
    expect(getAccessToken()).toBeNull();
  });

  it('S-04 (M3): usar un objeto de ejemplo solo lleva al inicio de sesión', async () => {
    mockPush.mockClear();
    await render(<DemoScreen />);
    await fireEvent.press(screen.getByRole('button', { name: new RegExp(t.items.drill) }));
    expect(mockPush.mock.calls).toEqual([[routes.loginFromDemo]]);
  });
});
