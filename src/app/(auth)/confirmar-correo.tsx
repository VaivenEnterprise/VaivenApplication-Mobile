import { EmailVerificationScreen } from '@/features/account-email';

/** Paso del registro: Crear cuenta → Confirmar correo → Iniciar sesión. */
export default function SignUpEmailVerificationRoute() {
  return <EmailVerificationScreen flow="signUp" />;
}
