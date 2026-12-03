import { CheckEmailScreen, EmailVerificationScreen } from '@/features/account-email';
import { useSession } from '@/features/auth/useSession';

/**
 * Paso entre el registro (o un login sin verificar) e «Iniciar sesión». Con la verificación
 * obligatoria se confirma con el enlace del correo (spec 023); si el servidor la tiene apagada y
 * el registro devolvió tokens, con el código (spec 022).
 */
export default function SignUpEmailVerificationRoute() {
  const { unverifiedEmail } = useSession();
  return unverifiedEmail === null ? (
    <EmailVerificationScreen flow="signUp" />
  ) : (
    <CheckEmailScreen />
  );
}
