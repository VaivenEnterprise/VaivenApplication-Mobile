import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys } from '@/features/auth/keys';
import {
  confirmEmailVerification,
  confirmPasswordReset,
  requestEmailVerification,
  requestPasswordReset,
  resendVerificationEmail,
} from './api';
import type { PasswordResetConfirmRequest } from './schemas';

/** Pide el código de confirmación del correo de la sesión. */
export function useRequestEmailVerification() {
  return useMutation({ mutationFn: requestEmailVerification });
}

/** Confirma el correo y refresca `GET /me` para que el Perfil muestre «Confirmado» (RF-02). */
export function useConfirmEmailVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => confirmEmailVerification(code),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.me }),
  });
}

export function useResendVerificationEmail() {
  return useMutation({ mutationFn: (email: string) => resendVerificationEmail(email) });
}

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: (email: string) => requestPasswordReset(email) });
}

export function useConfirmPasswordReset() {
  return useMutation({
    mutationFn: (body: PasswordResetConfirmRequest) => confirmPasswordReset(body),
  });
}
