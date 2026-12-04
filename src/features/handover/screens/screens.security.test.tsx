import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Linking } from 'react-native';
import { EvidenceScreen } from '@/features/handover/screens/EvidenceScreen';
import { QrScreen } from '@/features/handover/screens/QrScreen';
import { ScanScreen } from '@/features/handover/screens/ScanScreen';
import { installFakeApi, ok } from '@/test/fakeApi';
import { BOOKING_ID, fakeBooking } from '@/test/fakeBookings';
import { FAKE_TOKEN, fakeRecordedStage, fakeStage } from '@/test/fakeHandover';

// Spec 021-T038: seguridad de la entrega (QR, escaneo y evidencia).
jest.mock('expo-router', () => ({
  useIsFocused: () => true,
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }),
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
let mockScan: ((event: { data: string }) => void) | undefined;
jest.mock('expo-camera', () => {
  const { View } = jest.requireActual('react-native');
  const permission = { granted: true, canAskAgain: true, status: 'granted' };
  return {
    CameraView: (props: { onBarcodeScanned?: (event: { data: string }) => void }) => {
      mockScan = props.onBarcodeScanned;
      return <View testID="camera" />;
    },
    useCameraPermissions: () => [permission, jest.fn()],
  };
});
jest.mock('react-native-qrcode-svg', () => ({ __esModule: true, default: () => null }));
let mockPurpose: string | null = null;
jest.mock('@/features/images', () => ({
  useImageUpload: (purpose: string) => {
    mockPurpose = purpose;
    return { items: [], refs: [], isUploading: false, hasErrors: false };
  },
  PhotoPicker: () => null,
  RemoteImage: () => null,
}));

jest.setTimeout(30_000);
const BASE = `/bookings/${BOOKING_ID}`;

beforeEach(() => {
  mockScan = undefined;
  mockPurpose = null;
});
afterEach(() => jest.restoreAllMocks());

function show(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const writes = (calls: { method: string }[]) => calls.filter((c) => c.method !== 'GET');

const requester = () =>
  fakeBooking({ status: 'accepted', viewerRole: 'requester', delivery: fakeRecordedStage() });

describe('Entrega (seguridad)', () => {
  it.each([
    ['una dirección web', 'https://malicioso.example/robar'],
    ['un esquema peligroso', 'javascript:alert(1)'],
    ['el código de otra reserva', `vaiven://qr?b=${'f'.repeat(24)}&s=delivery&t=${FAKE_TOKEN}`],
  ])('Escanear: %s no confirma nada ni abre enlaces', async (_caso, data) => {
    const open = jest.spyOn(Linking, 'openURL');
    const api = installFakeApi({ [`GET ${BASE}`]: () => ok(requester()) });
    await show(<ScanScreen bookingId={BOOKING_ID} stage="delivery" />);
    await waitFor(() => expect(mockScan).toBeDefined());
    await act(async () => {
      mockScan?.({ data });
    });
    expect(writes(api.calls)).toHaveLength(0);
    expect(open).not.toHaveBeenCalled();
  });

  it('QR: quien debe escanear no puede generar el código', async () => {
    const api = installFakeApi({ [`GET ${BASE}`]: () => ok(requester()) });
    await show(<QrScreen bookingId={BOOKING_ID} stage="delivery" />);
    await waitFor(() => expect(api.calls.length).toBeGreaterThan(0));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(api.calls.some((c) => c.path.endsWith('/qr'))).toBe(false);
  });

  it('Evidencia: usa el propósito privado y abrirla no envía nada', async () => {
    const api = installFakeApi({
      [`GET ${BASE}`]: () =>
        ok(fakeBooking({ status: 'accepted', viewerRole: 'owner', delivery: fakeStage() })),
    });
    await show(<EvidenceScreen bookingId={BOOKING_ID} stage="delivery" />);
    await waitFor(() => expect(mockPurpose).toBe('evidence'));
    expect(writes(api.calls)).toHaveLength(0);
    expect(screen.queryByText(new RegExp(FAKE_TOKEN))).toBeNull();
  });
});
