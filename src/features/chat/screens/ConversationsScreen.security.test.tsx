import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { ConversationsScreen } from '@/features/chat/screens/ConversationsScreen';
import { es } from '@/i18n/es-MX';
import { installFakeApi, ok } from '@/test/fakeApi';
import { OTHER, fakeConversation } from '@/test/fakeChat';
import { INTERNAL, leakyFailure } from '@/test/fakeLeak';

// Spec 021-T038: seguridad de la lista de conversaciones.
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
  useIsFocused: () => true,
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
jest.mock('@/features/auth/useSession', () => ({
  useSession: () => ({
    status: 'authenticated',
    user: { ...jest.requireActual('@/test/fakeApi').fakeUser },
  }),
}));

jest.setTimeout(30_000);
afterEach(() => jest.restoreAllMocks());

function show() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ConversationsScreen />
    </QueryClientProvider>,
  );
}

describe('ConversationsScreen (seguridad)', () => {
  it('un enlace en la vista previa se muestra como texto y no se abre solo', async () => {
    const preview = '<a href="javascript:alert(1)">https://malicioso.example</a>';
    const open = jest.spyOn(Linking, 'openURL');
    installFakeApi({
      'GET /conversations': () =>
        ok({
          items: [
            fakeConversation({
              lastMessage: { preview, at: new Date().toISOString(), senderId: OTHER },
            }),
          ],
          nextCursor: null,
        }),
    });
    await show();
    expect(await screen.findByText(new RegExp('malicioso\\.example'))).toBeTruthy();
    expect(open).not.toHaveBeenCalled();
  });

  it('un fallo del servidor no muestra sus detalles internos', async () => {
    installFakeApi({ 'GET /conversations': () => leakyFailure() });
    await show();
    expect(await screen.findByText(es.errors.internal_error)).toBeTruthy();
    expect(screen.queryByText(new RegExp(INTERNAL))).toBeNull();
  });
});
