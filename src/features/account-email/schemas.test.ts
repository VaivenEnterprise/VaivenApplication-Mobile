import {
  normalizeCode,
  resetConfirmSchema,
  resetRequestSchema,
  verifyCodeSchema,
} from '@/features/account-email/schemas';
import { es } from '@/i18n/es-MX';

const c = es.accountEmail.validation;
const v = es.auth.validation;

const firstMessage = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0]?.message;

describe('esquemas de correo de cuenta (RF-08)', () => {
  it('acepta 8 dígitos con ceros iniciales y quita espacios', () => {
    expect(verifyCodeSchema.parse({ code: ' 0012 3456 ' })).toEqual({ code: '00123456' });
    expect(normalizeCode('1 2\t3')).toBe('123');
  });

  it.each([
    ['', c.codeRequired],
    ['1234567', c.codeInvalid],
    ['123456789', c.codeInvalid],
    ['1234567a', c.codeInvalid],
  ])('rechaza el código %p', (code, message) => {
    expect(firstMessage(verifyCodeSchema.safeParse({ code }))).toBe(message);
  });

  it('valida el correo de la recuperación', () => {
    expect(resetRequestSchema.parse({ email: '  ana@example.com ' })).toEqual({
      email: 'ana@example.com',
    });
    expect(firstMessage(resetRequestSchema.safeParse({ email: 'no-es-correo' }))).toBe(
      v.emailInvalid,
    );
  });

  it('exige contraseña nueva de 8 a 72 caracteres e igual a su confirmación', () => {
    const base = { code: '12345678', newPassword: 'una-nueva-larga', confirmPassword: '' };
    expect(firstMessage(resetConfirmSchema.safeParse(base))).toBe(v.confirmRequired);
    expect(
      firstMessage(resetConfirmSchema.safeParse({ ...base, confirmPassword: 'otra-distinta' })),
    ).toBe(v.confirmMismatch);
    expect(
      firstMessage(
        resetConfirmSchema.safeParse({ ...base, newPassword: 'corta', confirmPassword: 'corta' }),
      ),
    ).toBe(v.passwordTooShort);
    const long = 'x'.repeat(73);
    expect(
      firstMessage(
        resetConfirmSchema.safeParse({ ...base, newPassword: long, confirmPassword: long }),
      ),
    ).toBe(v.passwordTooLong);
    expect(
      resetConfirmSchema.safeParse({ ...base, confirmPassword: 'una-nueva-larga' }).success,
    ).toBe(true);
  });
});
