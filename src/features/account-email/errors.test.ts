import { accountEmailErrorMessage } from '@/features/account-email/errors';
import { es } from '@/i18n/es-MX';
import { ApiError, messageForCode } from '@/lib/api/errors';

const apiError = (code: ConstructorParameters<typeof ApiError>[0], status: number) =>
  new ApiError(code, 'texto crudo del servidor', status, 'req-1');

describe('accountEmailErrorMessage (RF-07)', () => {
  it('el 400 al confirmar es un código inválido o vencido', () => {
    expect(accountEmailErrorMessage(apiError('validation_failed', 400), 'confirm')).toBe(
      es.accountEmail.errors.invalidCode,
    );
  });

  it('el 400 al pedir el código usa el mensaje general', () => {
    expect(accountEmailErrorMessage(apiError('validation_failed', 400), 'request')).toBe(
      messageForCode('validation_failed'),
    );
  });

  it('429 y 503 tienen mensaje propio en ambos pasos', () => {
    for (const step of ['request', 'confirm'] as const) {
      expect(accountEmailErrorMessage(apiError('rate_limited', 429), step)).toBe(
        es.auth.formErrors.rateLimited,
      );
      expect(accountEmailErrorMessage(apiError('service_unavailable', 503), step)).toBe(
        es.accountEmail.errors.unavailable,
      );
    }
  });

  it('otros errores usan el mensaje del código y nunca el texto del servidor', () => {
    expect(accountEmailErrorMessage(apiError('network_error', 0), 'confirm')).toBe(
      messageForCode('network_error'),
    );
    expect(accountEmailErrorMessage(new Error('x'), 'confirm')).toBe(es.errors.unexpected);
  });
});
