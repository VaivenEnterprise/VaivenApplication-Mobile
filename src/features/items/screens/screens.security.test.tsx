import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { clearDraft } from '@/features/items/draft';
import { EditItemScreen } from '@/features/items/screens/EditItemScreen';
import { ItemDetailScreen } from '@/features/items/screens/ItemDetailScreen';
import { ItemFormScreen } from '@/features/items/screens/ItemFormScreen';
import { MyItemsScreen } from '@/features/items/screens/MyItemsScreen';
import { es } from '@/i18n/es-MX';
import { failure, installFakeApi, ok } from '@/test/fakeApi';
import { fakeCategories, fakeItem } from '@/test/fakeItems';
import { INTERNAL, leakyFailure } from '@/test/fakeLeak';

// Spec 021-T038: seguridad de las pantallas de objetos.
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }),
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
jest.mock('@/features/auth/useSession', () => ({
  useSession: () => ({ status: 'signedIn', user: { id: 'otra-persona' } }),
}));
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  Accuracy: { Low: 2 },
}));
jest.mock('@/features/images', () => ({
  useImageUpload: () => ({
    items: [],
    refs: [{ publicId: 'p1' }],
    isUploading: false,
    hasErrors: false,
  }),
  PhotoPicker: () => null,
  RemoteImage: () => null,
}));

jest.setTimeout(30_000);
const ID = '6731a2b3c4d5e6f7a8b9c0d1';

beforeEach(() => clearDraft());
afterEach(() => jest.restoreAllMocks());

function show(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const writes = <T extends { method: string }>(calls: T[]) =>
  calls.filter((c) => c.method !== 'GET');
const categories = { 'GET /categories': () => ok(fakeCategories) };

describe('Objetos (seguridad)', () => {
  it('Detalle: un tercero no recibe las acciones del dueño', async () => {
    installFakeApi({
      ...categories,
      [`GET /items/${ID}`]: () => ok(fakeItem({ declaredValueCents: null })),
    });
    await show(<ItemDetailScreen id={ID} />);
    expect((await screen.findAllByText(fakeItem().title)).length).toBeGreaterThan(0);
    for (const label of [es.items.owner.edit, es.items.owner.pause, es.items.owner.delete]) {
      expect(screen.queryByText(label)).toBeNull();
    }
  });

  it('Editar: un objeto ajeno o inexistente (404) no abre el formulario ni escribe', async () => {
    const api = installFakeApi({
      ...categories,
      [`GET /items/${ID}`]: () => failure(404, 'not_found'),
    });
    await show(<EditItemScreen id={ID} />);
    expect(await screen.findByText(es.items.detail.notFoundTitle)).toBeTruthy();
    expect(screen.queryByLabelText(es.items.form.title)).toBeNull();
    expect(writes(api.calls)).toHaveLength(0);
  });

  it('Publicar: el envío no lleva dueño, estado ni identificadores puestos por la app', async () => {
    const api = installFakeApi({
      ...categories,
      'POST /items': () => ({ status: 201, body: fakeItem() }),
    });
    await show(<ItemFormScreen />);
    await fireEvent.changeText(screen.getByLabelText(es.items.form.title), 'Taladro percutor');
    await fireEvent.press(await screen.findByRole('radio', { name: 'Herramientas eléctricas' }));
    await fireEvent.changeText(screen.getByLabelText(es.items.form.municipality), 'Coyoacán');
    await fireEvent.changeText(screen.getByLabelText(es.items.form.declaredValue), '1500');
    await fireEvent.press(screen.getByRole('button', { name: es.items.form.publish }));
    await waitFor(() => expect(writes(api.calls)).toHaveLength(1));
    const body = writes(api.calls)[0]?.body as Record<string, unknown>;
    for (const field of ['id', 'ownerId', 'owner', 'status', 'createdAt', 'role']) {
      expect(body).not.toHaveProperty(field);
    }
    expect(body.photos).toEqual([{ publicId: 'p1' }]);
  });

  it('Mis objetos: un fallo del servidor no muestra sus detalles internos', async () => {
    installFakeApi({ 'GET /me/items': () => leakyFailure() });
    await show(<MyItemsScreen />);
    expect(await screen.findByText(es.errors.internal_error)).toBeTruthy();
    expect(screen.queryByText(new RegExp(INTERNAL))).toBeNull();
  });
});
