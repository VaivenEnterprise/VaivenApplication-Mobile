import { render, screen } from '@testing-library/react-native';
import { RestoringScreen } from '@/features/auth/screens/RestoringScreen';
import { SessionContext } from '@/features/auth/session';
import { es } from '@/i18n/es-MX';

// Spec 021-T038: la pantalla de restauración no revela nada de la sesión ni ofrece cerrarla.
describe('RestoringScreen (seguridad)', () => {
  it.each([false, true])('sin red=%s no muestra datos ni acciones de sesión', async (offline) => {
    await render(
      <SessionContext.Provider
        value={{ restoreOffline: offline, retryRestore: jest.fn() } as never}
      >
        <RestoringScreen />
      </SessionContext.Provider>,
    );
    expect(screen.queryByText(/access-|refresh-|@/)).toBeNull();
    expect(screen.queryByText(es.auth.login.submit)).toBeNull();
    expect(screen.queryByText(es.profile.signOut)).toBeNull();
  });
});
