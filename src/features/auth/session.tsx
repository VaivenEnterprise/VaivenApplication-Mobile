import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { login, logout, refreshTokens, register } from '@/features/auth/api';
import {
  BIOMETRIC_UNLOCK_KEY,
  biometricsAvailable,
  confirmIdentity,
  isBiometricUnlockEnabled,
} from '@/features/auth/biometrics';
import { isEmailNotVerified } from '@/features/auth/errors';
import { INACTIVITY_TIMEOUT_MS, useInactivityTimeout } from '@/features/auth/inactivity';
import { LockScreen } from '@/features/auth/screens/LockScreen';
import { runBeforeSignOut } from '@/features/auth/signOutHooks';
import {
  toRegisterRequest,
  type AuthResult,
  type LoginInput,
  type RegisterInput,
  type Tokens,
  type User,
} from '@/features/auth/schemas';
import { getMe } from '@/features/profile/api';
import { es } from '@/i18n/es-MX';
import { setAccessToken, setSessionHandlers } from '@/lib/api/authInterceptor';
import { ApiError, isStepUpRequired } from '@/lib/api/errors';
import { secureStorage } from '@/lib/storage/secureStorage';

// Sesión de la app (spec 003 RF-02, RF-07, P-02): el token de acceso vive solo en
// memoria (`authInterceptor`) y el `refreshToken` en el almacén seguro. Nada de esto
// se registra en logs ni entra en la caché de consultas (RNF-01).

export const REFRESH_TOKEN_KEY = 'vaiven.refreshToken';

export type SessionStatus = 'loading' | 'signedOut' | 'signedIn';

/** Cuenta suspendida: `until` es la fecha de fin (ISO) solo si el servidor la informa. */
export type Suspension = { readonly until: string | null };

export type SessionValue = {
  status: SessionStatus;
  user: User | null;
  suspension: Suspension | null;
  /**
   * Spec 021-T014 (B-5): al arrancar no se llegó al servidor (sin red, tiempo agotado o 5xx) y hay
   * una sesión guardada. `status` sigue en `loading`: no se muestra el login ni se abre la sesión.
   */
  restoreOffline: boolean;
  /** Vuelve a intentar restaurar la sesión guardada (sin efecto si ya hay un intento en curso). */
  retryRestore: () => void;
  /**
   * Por qué el login muestra un aviso: la sesión se cerró por inactividad (spec 021-T015) o la
   * persona acaba de confirmar su correo tras registrarse. Se limpia al entrar.
   */
  signedOutReason: SignedOutReason;
  /**
   * En esta ejecución se cerró o venció una sesión: la raíz va a inicio de sesión y no a las
   * vistas de ejemplo, que son para quien abre la app sin sesión guardada.
   */
  sessionEnded: boolean;
  /**
   * Cuenta recién creada que aún no pasa por la confirmación del correo. Registrarse NO abre la
   * sesión: los tokens del registro quedan solo en memoria para pedir y confirmar el código.
   */
  pendingVerification: User | null;
  /**
   * Spec 023: correo que espera la verificación por enlace (registro sin tokens o login con 403
   * `email_not_verified`). Solo en memoria; se olvida al entrar o cerrar sesión.
   */
  unverifiedEmail: string | null;
  signIn: (input: LoginInput) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  /**
   * Termina el paso de confirmación del registro: cierra en el servidor la sesión del registro y
   * borra sus tokens de memoria. Con `verified`, el login avisa que el correo quedó confirmado.
   */
  finishSignUp: (verified: boolean) => Promise<void>;
  /** Cierra la sesión en el dispositivo al instante y avisa al servidor sin bloquear. */
  signOut: () => Promise<void>;
  /** Actualiza el usuario en memoria (p. ej. tras editar el perfil). */
  setUser: (user: User) => void;
  dismissSuspension: () => void;
};

export type SignedOutReason = 'inactivity' | 'emailVerified' | null;

export const SessionContext = createContext<SessionValue | null>(null);

/**
 * El contrato solo define `403 forbidden` para una cuenta suspendida (sin fecha). Si el
 * servidor agrega `suspendedUntil` en `details`, se muestra; si no, la pantalla omite la fecha.
 */
export function suspensionFrom(error: unknown): Suspension | null {
  if (!(error instanceof ApiError) || error.status !== 403 || isEmailNotVerified(error))
    return null;
  const detail = error.details.find((item) => item.field === 'suspendedUntil');
  return { until: detail?.issue ?? null };
}

type Props = {
  children: ReactNode;
  /** Tiempo sin uso antes de cerrar o bloquear la sesión; por defecto `INACTIVITY_TIMEOUT_MS`. */
  inactivityTimeoutMs?: number;
};

export function SessionProvider({ children, inactivityTimeoutMs = INACTIVITY_TIMEOUT_MS }: Props) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [suspension, setSuspension] = useState<Suspension | null>(null);
  const [restoreOffline, setRestoreOffline] = useState(false);
  const [locked, setLocked] = useState(false);
  const [signedOutReason, setSignedOutReason] = useState<SignedOutReason>(null);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [pendingVerification, setPendingVerification] = useState<User | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const refreshToken = useRef<string | null>(null);
  const restoreStarted = useRef(false);
  const restoring = useRef(false);

  const storeTokens = useCallback(async (tokens: Tokens) => {
    setAccessToken(tokens.accessToken);
    refreshToken.current = tokens.refreshToken;
    await secureStorage.set(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }, []);

  /** Borra todo rastro local de la sesión (tokens, usuario, caché y desbloqueo con biometría). */
  const clearLocal = useCallback(async () => {
    setAccessToken(null);
    refreshToken.current = null;
    setUser(null);
    setPendingVerification(null);
    setUnverifiedEmail(null);
    setLocked(false);
    setStatus('signedOut');
    setSessionEnded(true);
    queryClient.clear();
    await secureStorage.remove(REFRESH_TOKEN_KEY);
    await secureStorage.remove(BIOMETRIC_UNLOCK_KEY);
  }, [queryClient]);

  const open = useCallback(
    async (result: AuthResult) => {
      await storeTokens(result.tokens);
      setSuspension(null);
      setSignedOutReason(null);
      setUnverifiedEmail(null);
      setUser(result.user);
      setStatus('signedIn');
    },
    [storeTokens],
  );

  // Renovación para el cliente de API (single-flight en `authInterceptor`).
  useEffect(() => {
    setSessionHandlers({
      refresh: async () => {
        const current = refreshToken.current;
        if (current === null) return false;
        try {
          await storeTokens(await refreshTokens(current));
          return true;
        } catch {
          return false;
        }
      },
      onSessionExpired: () => {
        void clearLocal();
      },
    });
    return () => setSessionHandlers(null);
  }, [storeTokens, clearLocal]);

  // Restaura la sesión guardada (CA-02). Nunca dos intentos a la vez: renovar dos veces con el
  // mismo `refreshToken` lo marcaría como reutilizado y el servidor cerraría todas las sesiones.
  const restore = useCallback(async () => {
    if (restoring.current) return;
    restoring.current = true;
    try {
      const stored = await secureStorage.get(REFRESH_TOKEN_KEY);
      if (stored === null) {
        setRestoreOffline(false);
        setStatus('signedOut');
        return;
      }
      try {
        await storeTokens(await refreshTokens(stored));
        setUser(await getMe());
        setRestoreOffline(false);
        setStatus('signedIn');
      } catch (error) {
        const suspended = suspensionFrom(error);
        if (suspended !== null) setSuspension(suspended);
        // El 401 `stepUp` (spec 021-T033) no rechaza la sesión: solo pide confirmar la identidad.
        const definitive =
          error instanceof ApiError &&
          !isStepUpRequired(error) &&
          (error.status === 401 || error.status === 403);
        if (definitive) {
          // El servidor rechazó la sesión: se cierra y se borra el token (S-04c).
          setRestoreOffline(false);
          await clearLocal();
        } else {
          // Spec 021-T014 (B-5): sin red o con el servidor caído se conserva el token guardado y
          // se espera (estado «sin conexión»), sin mostrar el login ni dejar tokens en memoria.
          setAccessToken(null);
          refreshToken.current = null;
          setRestoreOffline(true);
        }
      }
    } finally {
      restoring.current = false;
    }
  }, [storeTokens, clearLocal]);

  // Al arrancar, una sola vez.
  useEffect(() => {
    if (restoreStarted.current) return;
    restoreStarted.current = true;
    void restore();
  }, [restore]);

  const retryRestore = useCallback(() => {
    void restore();
  }, [restore]);

  const signIn = useCallback(
    async (input: LoginInput) => {
      try {
        await open(await login(input));
      } catch (error) {
        const suspended = suspensionFrom(error);
        if (suspended !== null) setSuspension(suspended);
        if (isEmailNotVerified(error)) setUnverifiedEmail(input.email);
        throw error;
      }
    },
    [open],
  );

  // Crear cuenta → Confirmar correo → Iniciar sesión: el registro no abre la sesión. Los tokens
  // quedan solo en memoria (sin guardar el de refresco ni pasar a `signedIn`): cerrar la app en
  // este paso no deja una sesión abierta y las rutas con sesión siguen cerradas.
  const signUp = useCallback(async (input: RegisterInput) => {
    try {
      const result = await register(toRegisterRequest(input));
      const { tokens, user: created } = result;
      setAccessToken(tokens?.accessToken ?? null);
      refreshToken.current = tokens?.refreshToken ?? null;
      setSignedOutReason(null);
      // Con tokens (obligación apagada) se confirma con el código; sin ellos, con el enlace.
      setPendingVerification(tokens === undefined ? null : created);
      setUnverifiedEmail(tokens === undefined ? created.email : null);
    } catch (error) {
      const suspended = suspensionFrom(error);
      if (suspended !== null) setSuspension(suspended);
      throw error;
    }
  }, []);

  const finishSignUp = useCallback(async (verified: boolean) => {
    const token = refreshToken.current;
    setAccessToken(null);
    refreshToken.current = null;
    setPendingVerification(null);
    setSignedOutReason(verified ? 'emailVerified' : null);
    if (token === null) return;
    try {
      await logout(token);
    } catch {
      // El token de acceso vence solo; el de refresco nunca se guardó en el dispositivo.
    }
  }, []);

  const signOut = useCallback(async () => {
    // Tareas de otras features que necesitan la sesión viva (p. ej. baja del token de push, 011).
    await runBeforeSignOut();
    const token = refreshToken.current;
    await clearLocal();
    if (token === null) return;
    try {
      await logout(token);
    } catch {
      // El servidor ya no importa: el dispositivo quedó sin tokens y el de acceso vence solo.
    }
  }, [clearLocal]);

  const dismissSuspension = useCallback(() => setSuspension(null), []);

  // Spec 021-T015 (RF-14): tras `inactivityTimeoutMs` sin uso, con el desbloqueo con biometría
  // activado la sesión se BLOQUEA (sin token de acceso ni caché en memoria; el de refresco sigue en
  // el almacén seguro); sin él, se CIERRA como «Cerrar sesión» y el login lo explica.
  const onInactive = useCallback(async () => {
    if ((await isBiometricUnlockEnabled()) && (await biometricsAvailable())) {
      setAccessToken(null);
      setUser(null);
      queryClient.clear();
      setStatus('loading');
      setLocked(true);
      return;
    }
    await signOut();
    setSignedOutReason('inactivity');
  }, [queryClient, signOut]);

  const markActivity = useInactivityTimeout(
    status === 'signedIn' && !locked,
    inactivityTimeoutMs,
    () => void onInactive(),
  );

  /** Biometría para salir del bloqueo; si la persona se confirma, se restaura la sesión guardada. */
  const unlock = useCallback(async () => {
    const ok = await confirmIdentity(es.auth.lock.prompt, es.auth.lock.cancel);
    if (!ok) return false;
    setLocked(false);
    void restore();
    return true;
  }, [restore]);

  const value = useMemo<SessionValue>(
    () => ({
      status,
      user,
      suspension,
      restoreOffline,
      retryRestore,
      signedOutReason,
      sessionEnded,
      pendingVerification,
      unverifiedEmail,
      signIn,
      signUp,
      finishSignUp,
      signOut,
      setUser,
      dismissSuspension,
    }),
    [
      status,
      user,
      suspension,
      restoreOffline,
      retryRestore,
      signedOutReason,
      sessionEnded,
      pendingVerification,
      unverifiedEmail,
      signIn,
      signUp,
      finishSignUp,
      signOut,
      dismissSuspension,
    ],
  );

  return (
    <SessionContext.Provider value={value}>
      {locked ? (
        <LockScreen onUnlock={unlock} onSignOut={() => void signOut()} />
      ) : (
        // Cualquier toque dentro de la app cuenta como actividad (no captura ni bloquea el toque).
        <View style={styles.fill} onTouchStart={markActivity}>
          {children}
        </View>
      )}
    </SessionContext.Provider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
