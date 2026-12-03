import { es } from '@/i18n/es-MX';
import { ApiError, messageForCode } from '@/lib/api/errors';

export type AccountEmailStep = 'request' | 'confirm';

/**
 * Mensaje para un fallo de los flujos de correo (RF-07). En el paso de confirmar, el 400 es un
 * código inválido, vencido o gastado (el servidor no distingue). El 503 significa función
 * desactivada. Nunca muestra texto crudo del servidor.
 */
export function accountEmailErrorMessage(error: unknown, step: AccountEmailStep): string {
  if (!(error instanceof ApiError)) return es.errors.unexpected;
  if (error.code === 'validation_failed' && step === 'confirm')
    return es.accountEmail.errors.invalidCode;
  if (error.code === 'rate_limited') return es.auth.formErrors.rateLimited;
  if (error.code === 'service_unavailable') return es.accountEmail.errors.unavailable;
  return messageForCode(error.code);
}
