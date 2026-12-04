/// <reference types="node" />
import { fireEvent, renderRouter, screen, testRouter, waitFor } from 'expo-router/testing-library';
import path from 'node:path';
import { REFRESH_TOKEN_KEY } from '@/features/auth/session';
import { es } from '@/i18n/es-MX';
import { resetAuthInterceptor } from '@/lib/api/authInterceptor';
import {
  failure,
  fakeTokens,
  fakeUser,
  installFakeApi,
  installMemorySecureStore,
  ok,
} from '@/test/fakeApi';

jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
  configResult: { ok: true, config: { apiBaseUrl: 'http://api.test', appEnv: 'development' } },
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const APP_DIR = path.resolve(__dirname, 'app');
const TAB_LABELS = [
  es.tabs.home,
  es.tabs.explore,
  es.tabs.myItems,
  es.tabs.activity,
  es.tabs.profile,
] as const;

const sessionApi = {
  'POST /auth/refresh': () => ok({ tokens: fakeTokens(2) }),
  'GET /me': () => ok(fakeUser),
  'GET /items': () => ok({ items: [], nextCursor: null }),
  'GET /me/items': () => ok({ items: [], nextCursor: null }),
  'GET /categories': () => ok([]),
  'GET /me/bookings': () => ok({ items: [], nextCursor: null }),
  'GET /conversations': () => ok({ items: [], nextCursor: null }),
  'GET /conversations/unread-count': () => ok({ count: 2 }),
};

beforeEach(() => {
  resetAuthInterceptor();
});

afterEach(() => {
  jest.restoreAllMocks();
});

// El primer test carga toda la app en frío (renderRouter); igual que las demás pruebas de integración.
jest.setTimeout(120_000);

describe('auth gate (RF-04)', () => {
  it('al abrir sin sesión muestra las vistas de ejemplo, sin llamar a la API', async () => {
    installMemorySecureStore();
    installFakeApi({});
    const fetchSpy = jest.spyOn(globalThis, 'fetch');
    await renderRouter(APP_DIR);
    await waitFor(() => expect(screen).toHavePathname('/demo'));
    expect(await screen.findByText(es.demo.notice)).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('desde el ejemplo, intentar usar un objeto lleva a inicio de sesión con el aviso', async () => {
    installMemorySecureStore();
    installFakeApi({});
    await renderRouter(APP_DIR);
    await fireEvent.press(
      await screen.findByRole('button', { name: new RegExp(es.demo.items.drill) }),
    );
    await waitFor(() => expect(screen).toHavePathname('/login'));
    expect(await screen.findByText(es.demo.loginPrompt)).toBeTruthy();
  });

  it('sin sesión no se puede entrar a una ruta de pestañas', async () => {
    installMemorySecureStore();
    installFakeApi({});
    await renderRouter(APP_DIR, { initialUrl: '/perfil' });
    await waitFor(() => expect(screen).toHavePathname('/demo'));
    expect(screen.queryByRole('tab', { name: es.tabs.profile })).toBeNull();
  });

  it('muestra la pantalla de carga mientras restaura la sesión, sin parpadeo de inicio de sesión', async () => {
    installMemorySecureStore({ [REFRESH_TOKEN_KEY]: 'refresh-1' });
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    installFakeApi({
      ...sessionApi,
      'POST /auth/refresh': async () => {
        await gate;
        return ok({ tokens: fakeTokens(2) });
      },
    });
    await renderRouter(APP_DIR);
    expect(screen.getByLabelText(es.auth.restoring, { hidden: true })).toBeTruthy();
    expect(screen.queryByRole('button', { name: es.auth.login.submit })).toBeNull();
    release();
    await waitFor(() => expect(screen).toHavePathname('/inicio'));
  });

  it('CA-02: con sesión guardada entra directo a las pestañas sin pedir datos', async () => {
    installMemorySecureStore({ [REFRESH_TOKEN_KEY]: 'refresh-1' });
    installFakeApi(sessionApi);
    await renderRouter(APP_DIR);
    await waitFor(() => expect(screen).toHavePathname('/inicio'));
    expect(screen.queryByRole('button', { name: es.auth.login.submit })).toBeNull();
  });

  it('con el token guardado vencido vuelve a inicio de sesión', async () => {
    installMemorySecureStore({ [REFRESH_TOKEN_KEY]: 'refresh-viejo' });
    installFakeApi({ 'POST /auth/refresh': () => failure(401, 'unauthorized') });
    await renderRouter(APP_DIR);
    await waitFor(() => expect(screen).toHavePathname('/login'));
  });

  it('cuenta suspendida: aviso con la fecha y «Entendido» lleva a inicio de sesión', async () => {
    installMemorySecureStore({ [REFRESH_TOKEN_KEY]: 'refresh-1' });
    installFakeApi({
      'POST /auth/refresh': () => ok({ tokens: fakeTokens(2) }),
      'GET /me': () =>
        failure(403, 'forbidden', [{ field: 'suspendedUntil', issue: '2026-12-01T18:00:00Z' }]),
    });
    await renderRouter(APP_DIR);
    expect(await screen.findByText(es.auth.suspended.title)).toBeTruthy();
    expect(screen.getByText(/Hasta el 1 de diciembre de 2026/)).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: es.auth.suspended.action }));
    await waitFor(() => expect(screen).toHavePathname('/login'));
  });
});

describe('pestañas (RF-05, RF-13)', () => {
  async function openSignedIn(initialUrl?: string) {
    installMemorySecureStore({ [REFRESH_TOKEN_KEY]: 'refresh-1' });
    installFakeApi(sessionApi);
    await renderRouter(APP_DIR, initialUrl === undefined ? {} : { initialUrl });
    await waitFor(() => expect(screen.getAllByRole('tab').length).toBeGreaterThan(0));
  }

  it('CA-10: la barra tiene cinco etiquetas y ninguna es «Mensajes»', async () => {
    await openSignedIn();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((tab) => tab.props.accessibilityLabel)).toEqual([...TAB_LABELS]);
    expect(screen.queryByRole('tab', { name: es.tabs.messages })).toBeNull();
  });

  it('la pestaña activa se anuncia como seleccionada', async () => {
    await openSignedIn();
    expect(screen.getByRole('tab', { name: es.tabs.home, selected: true })).toBeTruthy();
    expect(screen.getByRole('tab', { name: es.tabs.explore, selected: false })).toBeTruthy();
  });

  it('CA-06: «Actividad» abre la lista real de la spec 007', async () => {
    await openSignedIn();
    await fireEvent.press(screen.getByRole('tab', { name: es.tabs.activity }));
    await waitFor(() => expect(screen).toHavePathname('/actividad'));
    expect(screen.getByRole('tab', { name: es.tabs.activity, selected: true })).toBeTruthy();
    expect(await screen.findByText(es.bookings.activity.emptyRequesterTitle)).toBeTruthy();
    expect(screen.queryByText(es.tabs.soon)).toBeNull();
  });

  it('«Explorar» abre la búsqueda real de la spec 006', async () => {
    await openSignedIn();
    await fireEvent.press(screen.getByRole('tab', { name: es.tabs.explore }));
    await waitFor(() => expect(screen).toHavePathname('/explorar'));
    expect(screen.getByRole('tab', { name: es.tabs.explore, selected: true })).toBeTruthy();
    expect(await screen.findByPlaceholderText(es.search.placeholder)).toBeTruthy();
    expect(screen.getByText(es.search.popularProjects)).toBeTruthy();
    expect(screen.queryByText(es.tabs.soon)).toBeNull();
  });

  it('«Mis objetos» abre la lista real de la spec 005', async () => {
    await openSignedIn();
    await fireEvent.press(screen.getByRole('tab', { name: es.tabs.myItems }));
    await waitFor(() => expect(screen).toHavePathname('/mis-objetos'));
    expect(screen.getByRole('tab', { name: es.tabs.myItems, selected: true })).toBeTruthy();
    expect(await screen.findByText(es.items.list.emptyTitle)).toBeTruthy();
  });

  it('publicar vive en Mis objetos y editar junto al detalle del objeto (021-T037)', async () => {
    await openSignedIn();
    await testRouter.navigate('/mis-objetos/nuevo');
    expect(await screen.findByRole('header', { name: es.items.form.createTitle })).toBeTruthy();
    await testRouter.navigate('/objeto/abc/editar');
    expect(await screen.findByText(es.items.detail.notFoundTitle)).toBeTruthy();
  });

  it('la ruta Mensajes es la lista real de la spec 008 y no aparece en la barra', async () => {
    await openSignedIn();
    await testRouter.navigate('/mensajes');
    expect(await screen.findByText(es.chat.list.emptyTitle)).toBeTruthy();
    expect(screen.queryByText(es.tabs.soon)).toBeNull();
    expect(screen.queryByRole('tab', { name: es.tabs.messages })).toBeNull();
  });

  it('Inicio muestra la insignia de mensajes sin leer en el botón de mensajes (spec 008)', async () => {
    await openSignedIn();
    expect(
      await screen.findByRole('button', { name: `${es.inicio.messages}, 2 ${es.inicio.unread}` }),
    ).toBeTruthy();
  });

  it('el botón de mensajes de Inicio abre la lista de conversaciones', async () => {
    await openSignedIn();
    await fireEvent.press(
      await screen.findByRole('button', { name: new RegExp(`^${es.inicio.messages}`) }),
    );
    await waitFor(() => expect(screen).toHavePathname('/mensajes'));
    expect(await screen.findByText(es.chat.list.emptyTitle)).toBeTruthy();
  });

  it('la ruta del chat es la pantalla real: una conversación ajena no se encuentra', async () => {
    await openSignedIn();
    await testRouter.navigate('/chat/abc');
    expect(await screen.findByText(es.chat.chat.notFound)).toBeTruthy();
    expect(screen.queryByText(es.tabs.placeholder.chat)).toBeNull();
  });

  it('el detalle de objeto, el de reserva y el de proyecto son reales (specs 005 y 007)', async () => {
    await openSignedIn();
    await testRouter.navigate('/objeto/abc');
    expect(await screen.findByText(es.items.detail.notFoundTitle)).toBeTruthy();
    await testRouter.navigate('/reserva/abc');
    expect(await screen.findByText(es.bookings.detail.notFoundTitle)).toBeTruthy();
    await testRouter.navigate('/proyecto/no-existe');
    expect(await screen.findByText(es.bookings.guide.notFoundTitle)).toBeTruthy();
    expect(screen.queryByText(es.tabs.placeholder.project)).toBeNull();
  });
});

describe('registro → revisar correo → login (spec 023)', () => {
  const t = es.accountEmail.link;

  async function register() {
    const r = es.auth.register;
    await renderRouter(APP_DIR, { initialUrl: '/register' });
    await fireEvent.changeText(await screen.findByLabelText(r.name), 'Ana López');
    await fireEvent.changeText(screen.getByLabelText(r.email), 'ana@example.com');
    await fireEvent.changeText(screen.getByLabelText(r.password), 'una-contrasena');
    await fireEvent.changeText(screen.getByLabelText(r.confirm), 'una-contrasena');
    await fireEvent.press(screen.getByRole('checkbox', { name: r.adult }));
    await fireEvent.press(screen.getByRole('checkbox', { name: /Acepto los/ }));
    await fireEvent.press(screen.getByRole('button', { name: r.submit }));
  }

  it('tras crear la cuenta pide revisar el correo y desde ahí lleva al login (CA-01)', async () => {
    installMemorySecureStore();
    installFakeApi({
      'POST /auth/register': () => ({
        status: 201,
        body: { user: fakeUser, verificationRequired: true },
      }),
    });
    await register();
    expect(await screen.findByText(t.title)).toBeTruthy();
    expect(screen.getByText(new RegExp(fakeUser.email))).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: t.toLogin }));
    await waitFor(() => expect(screen).toHavePathname('/login'));
  });

  it('llegando desde el login, «Ir a iniciar sesión» funciona al primer toque (CA-01)', async () => {
    installMemorySecureStore();
    installFakeApi({
      'POST /auth/register': () => ({
        status: 201,
        body: { user: fakeUser, verificationRequired: true },
      }),
    });
    const r = es.auth.register;
    await renderRouter(APP_DIR, { initialUrl: '/login' });
    await fireEvent.press(await screen.findByRole('link', { name: es.auth.login.createOne }));
    await fireEvent.changeText(await screen.findByLabelText(r.name), 'Ana López');
    await fireEvent.changeText(screen.getByLabelText(r.email), 'ana@example.com');
    await fireEvent.changeText(screen.getByLabelText(r.password), 'una-contrasena');
    await fireEvent.changeText(screen.getByLabelText(r.confirm), 'una-contrasena');
    await fireEvent.press(screen.getByRole('checkbox', { name: r.adult }));
    await fireEvent.press(screen.getByRole('checkbox', { name: /Acepto los/ }));
    await fireEvent.press(screen.getByRole('button', { name: r.submit }));

    await fireEvent.press(await screen.findByRole('button', { name: t.toLogin }));
    await waitFor(() => expect(screen).toHavePathname('/login'));
    expect(screen.queryByText(t.title)).toBeNull();
  });

  it('el enlace vaiven://login?verified=1 abre el login con el aviso (CA-03)', async () => {
    installMemorySecureStore();
    installFakeApi({});
    await renderRouter(APP_DIR, { initialUrl: '/login?verified=1' });
    expect(await screen.findByText(t.returned)).toBeTruthy();
  });
});
