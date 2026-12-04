import { fireEvent, render, screen } from '@testing-library/react-native';
import { DemoScreen } from '@/features/demo/screens/DemoScreen';
import { es } from '@/i18n/es-MX';
import { routes } from '@/lib/routes';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

const t = es.demo;

beforeEach(() => mockPush.mockClear());

describe('vistas de ejemplo sin sesión', () => {
  it('no llama a la red', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    await render(<DemoScreen />);
    await fireEvent.press(screen.getByRole('tab', { name: t.sections.explore }));
    await fireEvent.press(screen.getByRole('tab', { name: t.sections.myItems }));
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('intentar usar un objeto o publicar manda a inicio de sesión', async () => {
    await render(<DemoScreen />);
    await fireEvent.press(screen.getByRole('button', { name: new RegExp(t.items.drill) }));
    await fireEvent.press(screen.getByRole('tab', { name: t.sections.explore }));
    await fireEvent.press(screen.getByRole('button', { name: new RegExp(t.items.tent) }));
    await fireEvent.press(screen.getByRole('tab', { name: t.sections.myItems }));
    await fireEvent.press(screen.getByRole('button', { name: t.publish }));
    expect(mockPush.mock.calls).toEqual([
      [routes.loginFromDemo],
      [routes.loginFromDemo],
      [routes.loginFromDemo],
    ]);
  });

  it('cada sección muestra solo su contenido', async () => {
    await render(<DemoScreen />);
    expect(screen.getByRole('header', { name: es.inicio.recent })).toBeTruthy();

    await fireEvent.press(screen.getByRole('tab', { name: t.sections.explore }));
    expect(screen.getByRole('header', { name: t.exploreTitle })).toBeTruthy();
    for (const title of Object.values(t.items)) {
      expect(screen.getByRole('button', { name: new RegExp(title) })).toBeTruthy();
    }
    expect(screen.queryByRole('header', { name: es.inicio.recent })).toBeNull();

    await fireEvent.press(screen.getByRole('tab', { name: t.sections.myItems }));
    expect(screen.getByRole('header', { name: t.myItemsTitle })).toBeTruthy();
    expect(screen.getByRole('button', { name: new RegExp(t.items.ladder) })).toBeTruthy();
    expect(screen.queryByRole('button', { name: new RegExp(t.items.tent) })).toBeNull();
  });

  it('los botones fijos llevan a crear cuenta y a iniciar sesión', async () => {
    await render(<DemoScreen />);
    await fireEvent.press(screen.getByRole('button', { name: t.createAccount }));
    await fireEvent.press(screen.getByRole('button', { name: t.signIn }));
    expect(mockPush.mock.calls).toEqual([[routes.register], [routes.login]]);
  });
});
