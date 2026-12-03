import { z } from 'zod';
import { EMAIL_MAX, PASSWORD_MAX, PASSWORD_MIN } from '@/features/auth/schemas';
import { es } from '@/i18n/es-MX';

// Formularios de la spec 022 (RF-08). Contrato: `AccountEmailCode` es `^[0-9]{8}$` y la contraseña
// nueva, de 8 a 72 caracteres, como en el registro.

const v = es.auth.validation;
const c = es.accountEmail.validation;

export const CODE_LENGTH = 8;

/** Quita los espacios que la gente copia del correo; conserva los ceros iniciales (es texto). */
export const normalizeCode = (value: string): string => value.replace(/\s/g, '');

const codeField = z
  .string()
  .transform(normalizeCode)
  .pipe(
    z
      .string()
      .min(1, c.codeRequired)
      .regex(new RegExp(`^[0-9]{${CODE_LENGTH}}$`), c.codeInvalid),
  );

const emailField = z
  .string()
  .trim()
  .min(1, v.emailRequired)
  .max(EMAIL_MAX, v.emailInvalid)
  .pipe(z.email(v.emailInvalid));

export const verifyCodeSchema = z.object({ code: codeField });

export const resetRequestSchema = z.object({ email: emailField });

export const resetConfirmSchema = z
  .object({
    code: codeField,
    newPassword: z
      .string()
      .min(1, v.passwordRequired)
      .min(PASSWORD_MIN, v.passwordTooShort)
      .max(PASSWORD_MAX, v.passwordTooLong),
    confirmPassword: z.string().min(1, v.confirmRequired),
  })
  .refine((data) => data.confirmPassword === '' || data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    error: v.confirmMismatch,
  });

export type VerifyCodeInput = z.input<typeof verifyCodeSchema>;
export type VerifyCodeValues = z.output<typeof verifyCodeSchema>;
export type ResetRequestInput = z.input<typeof resetRequestSchema>;
export type ResetRequestValues = z.output<typeof resetRequestSchema>;
export type ResetConfirmInput = z.input<typeof resetConfirmSchema>;
export type ResetConfirmValues = z.output<typeof resetConfirmSchema>;

/** Cuerpo de `POST /auth/password-reset/confirm`: la confirmación no viaja al servidor. */
export type PasswordResetConfirmRequest = { email: string; code: string; newPassword: string };
