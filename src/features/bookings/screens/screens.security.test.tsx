import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { ActivityScreen } from '@/features/bookings/screens/ActivityScreen';
import { BookingDetailScreen } from '@/features/bookings/screens/BookingDetailScreen';
import { RequestScreen } from '@/features/bookings/screens/RequestScreen';
import { es } from '@/i18n/es-MX';
import { failure, installFakeApi, ok } from '@/test/fakeApi';
import { BOOKING_ID, ITEM_ID, fakeBooking } from '@/test/fakeBookings';
import { fakeItem } from '@/test/fakeItems';
import { INTERNAL, leakyFailure } from '@/test/fakeLeak';

// Spec 021-T038: seguridad de las pantallas de reservas.
jest.mock('expo-router', () => ({
  useIsFocused: () => true,
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), dismissTo: jest.fn() }),
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
jest.mock('@/features/auth/useSession', () => ({
  useSession: () => ({
    status: 'signedIn',
    user: { ...jest.requireActual('@/test/fakeApi').fakeUser },
  }),
}));
jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: () => null,
  DateTimePickerAndroid: { open: jest.fn() },
}));

jest.setTimeout(30_000);
afterEach(() => jest.restoreAllMocks());

function show(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const writes = (calls: { method: string }[]) => calls.filter((c) => c.method !== 'GET');

describe('Reservas (seguridad)', () => {
  it('Actividad: un fallo del servidor no muestra sus detalles internos', async () => {
    installFakeApi({ 'GET /me/bookings': () => leakyFailure() });
    await show(<ActivityScreen />);
    expect(await screen.findByText(es.errors.internal_error)).toBeTruthy();
    expect(screen.queryByText(new RegExp(INTERNAL))).toBeNull();
  });

  it('Detalle: una reserva ajena (404) no muestra datos ni acciones, y no escribe nada', async () => {
    const api = installFakeApi({
      [`GET /bookings/${BOOKING_ID}`]: () => failure(404, 'not_found'),
    });
    await show(<BookingDetailScreen id={BOOKING_ID} />);
    await waitFor(() => expect(api.calls.length).toBeGreaterThan(0));
    await waitFor(() => expect(screen.queryByLabelText(es.bookings.actions.cancel)).toBeNull());
    expect(screen.queryByText(fakeBooking().item.title)).toBeNull();
    expect(screen.queryByLabelText(es.bookings.actions.accept)).toBeNull();
    expect(writes(api.calls)).toHaveLength(0);
  });

  it('Detalle: el solicitante no recibe acciones de propietario', async () => {
    installFakeApi({ [`GET /bookings/${BOOKING_ID}`]: () => ok(fakeBooking()) });
    await show(<BookingDetailScreen id={BOOKING_ID} />);
    await screen.findByText(fakeBooking().item.title);
    expect(screen.queryByLabelText(es.bookings.actions.accept)).toBeNull();
    expect(screen.queryByLabelText(es.bookings.actions.reject)).toBeNull();
  });

  it('Solicitar: abrir la pantalla no crea ninguna reserva sin confirmación', async () => {
    const api = installFakeApi({
      [`GET /items/${ITEM_ID}`]: () =>
        ok(fakeItem({ owner: { ...fakeItem().owner, id: 'otra-persona' } })),
    });
    await show(<RequestScreen itemId={ITEM_ID} />);
    const send = await screen.findByLabelText(es.bookings.request.send);
    expect(send.props.accessibilityState.disabled).toBe(true);
    expect(writes(api.calls)).toHaveLength(0);
  });
});
