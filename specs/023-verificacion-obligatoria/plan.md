# Plan 023

- **Dependencias nuevas:** ninguna.

| Archivo | Cambio |
|---|---|
| `features/auth/schemas.ts`, `api.ts` | `registerResultSchema` con `tokens` opcional |
| `features/auth/errors.ts`, `session.tsx` | `isEmailNotVerified`, estado `unverifiedEmail`, el 403 de verificación no suspende |
| `features/auth/screens/LoginScreen.tsx` | Redirige a «Revisa tu correo»; aviso con `?verified=1` |
| `features/account-email/` | `resendVerificationEmail`, `CheckEmailScreen` |
| `app/(auth)/confirmar-correo.tsx` | Elige enlace (023) o código (022) |
| `lib/api/authInterceptor.ts` | El reenvío es ruta pública |
