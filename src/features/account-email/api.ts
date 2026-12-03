import { z } from 'zod';
import { request } from '@/lib/api/client';
import type { PasswordResetConfirmRequest } from './schemas';

// Correo de cuenta (`backend/api/paths/auth.yaml`, backend 023). Responden 202 o 204 sin cuerpo,
// que llega como `null`. Ninguna registra correo, código ni contraseña (RNF-01).

/** Sesión: pide un código para el correo de la cuenta (202). */
export async function requestEmailVerification(): Promise<void> {
  await request('/auth/email-verification/request', z.null(), { method: 'POST' });
}

/** Sesión: confirma el correo con el código (204). Un 400 es código inválido o vencido. */
export async function confirmEmailVerification(code: string): Promise<void> {
  await request('/auth/email-verification/confirm', z.null(), {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

/** Pública (spec 023): reenvía el enlace «Verificar mi correo»; 202 exista o no la cuenta. */
export async function resendVerificationEmail(email: string): Promise<void> {
  await request('/auth/email-verification/resend', z.null(), {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

/** Pública: la respuesta es la misma exista o no la cuenta (202). */
export async function requestPasswordReset(email: string): Promise<void> {
  await request('/auth/password-reset/request', z.null(), {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

/** Pública: cambia la contraseña y cierra las sesiones anteriores; no inicia sesión (204). */
export async function confirmPasswordReset(body: PasswordResetConfirmRequest): Promise<void> {
  await request('/auth/password-reset/confirm', z.null(), {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
