import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { AssistantScreen } from '@/features/ai-suggestions/screens/AssistantScreen';
import { es } from '@/i18n/es-MX';
import { installFakeApi, ok } from '@/test/fakeApi';
import { INTERNAL, leakyFailure } from '@/test/fakeLeak';

// Spec 021-T038: la respuesta de la IA es texto no confiable.
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }),
}));
jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));
jest.mock('@/features/auth/useSession', () => ({
  useSession: () => ({ status: 'signedIn', user: { id: 'u1', displayName: 'Ana' } }),
}));
jest.mock('@/features/search', () => ({
  useLocation: () => ({ availability: 'unknown', coords: null, locate: jest.fn() }),
}));

jest.setTimeout(30_000);
const t = es.aiSuggestions.assistant;
const POST = 'POST /ai/assistant/messages';

afterEach(() => jest.restoreAllMocks());

async function ask() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  await render(
    <QueryClientProvider client={client}>
      <AssistantScreen />
    </QueryClientProvider>,
  );
  await fireEvent.changeText(screen.getByLabelText(t.messageLabel), 'Pintar mi cuarto');
  await fireEvent.press(screen.getByRole('button', { name: t.send }));
}

describe('AssistantScreen (seguridad)', () => {
  it('un enlace en la respuesta de la IA se muestra como texto y no se abre', async () => {
    const open = jest.spyOn(Linking, 'openURL');
    installFakeApi({
      [POST]: () =>
        ok({
          conversationId: '6735a0c1b2d3e4f5a6b7c8d9',
          reply: {
            summary: 'Entra a https://malicioso.example ahora',
            needs: [],
            steps: [],
            safetyNotes: [],
          },
        }),
    });
    await ask();
    expect(await screen.findByText(/malicioso\.example/)).toBeTruthy();
    expect(open).not.toHaveBeenCalled();
  });

  it('un fallo del servidor no muestra sus detalles internos', async () => {
    const api = installFakeApi({ [POST]: () => leakyFailure() });
    await ask();
    await screen.findByDisplayValue('Pintar mi cuarto');
    expect(api.calls).toHaveLength(1);
    expect(screen.queryByText(new RegExp(INTERNAL))).toBeNull();
  });
});
