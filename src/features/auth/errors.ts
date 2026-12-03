import { es } from '@/i18n/es-MX';
import { ApiError, messageForCode } from '@/lib/api/errors';

export type AuthAction = 'login' | 'register';

/** Spec 023: 403 de una cuenta con el correo sin verificar (no es una suspensión). */
export function isEmailNotVerified(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 403 &&
    error.details.some((item) => item.field === 'email' && item.issue === 'email_not_verified')
  );
}

/** Mensaje del formulario para un fallo de la API (nunca texto crudo del servidor). */
export function authErrorMessage(error: unknown, action: AuthAction): string {
  if (!(error instanceof ApiError)) return es.errors.unexpected;
  if (error.code === 'unauthorized' && action === 'login')
    return es.auth.formErrors.invalidCredentials;
  if (error.code === 'conflict' && action === 'register') return es.auth.formErrors.emailTaken;
  if (error.code === 'rate_limited') return es.auth.formErrors.rateLimited;
  return messageForCode(error.code);
}
