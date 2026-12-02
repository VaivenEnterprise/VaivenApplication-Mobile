# Plan 022 — Confirmación de correo y recuperación de contraseña (móvil)

- **Spec:** `spec.md` · **Dueño:** MO-A · **Contrato:** `../vaiven-backend/api/paths/auth.yaml`
- **Dependencias nuevas:** ninguna.

## 1. Estructura

```
src/features/account-email/
  api.ts            # 4 operaciones; 202/204 sin cuerpo → z.null()
  schemas.ts        # código (8 dígitos), correo, contraseña nueva + confirmación
  errors.ts         # 400 → código inválido, 429, 503, resto messageForCode
  hooks.ts          # mutaciones; confirmar invalida authKeys.me
  useResendCooldown.ts  # 60 s entre envíos
  components/EmailVerificationRow.tsx   # fila del Perfil (renderExtraRows)
  screens/EmailVerificationScreen.tsx
  screens/PasswordResetScreen.tsx
  index.ts
src/i18n/accountEmail.ts                 # + una línea en es-MX.ts
src/app/(auth)/recuperar.tsx             # ruta pública
src/app/(tabs)/perfil/confirmar-correo.tsx
```

## 2. Cambios fuera de la feature (mínimos)

| Archivo | Cambio | Motivo |
|---|---|---|
| `src/lib/api/authInterceptor.ts` | `isAuthPath` excluye `/auth/email-verification/*` | RF-03: hoy todo `/auth/*` viaja sin token y la confirmación daría 401 |
| `src/features/auth/schemas.ts` | `emailVerifiedAt: z.string().optional()` en `userSchema` | RF-01; opcional, así que las cuentas antiguas siguen válidas |
| `src/features/auth/screens/LoginScreen.tsx` | Enlace «¿Olvidaste tu contraseña?» | RF-04 |
| `src/lib/routes.ts` | `passwordReset`, `verifyEmail` | Rutas en un solo lugar |
| `src/app/(tabs)/perfil/index.tsx` | Agrega `EmailVerificationRow` a `renderExtraRows` | Mismo mecanismo que 010, 011 y 015 |
| `docs/calidad/contrato-endpoints.md` | Las 4 operaciones pasan de «pendiente» a «consumida» | Lo vigila `contract-coverage.test.ts` |

## 3. Decisiones

- **Recuperación en una sola pantalla con dos pasos.** El estado (correo del paso 1) se queda en memoria y no viaja en la URL, para no dejar el correo en el historial de navegación (RNF-01).
- **Éxito de la recuperación:** se muestra un aviso y `router.replace(routes.login)`. No se toca la sesión, porque nunca hubo una.
- **Código:** se guarda solo en el estado del formulario. Teclado `number-pad`, `autoComplete="one-time-code"` y `textContentType="oneTimeCode"`, máximo 8 caracteres.
- **Espera para reenviar:** un contador local de 60 s que arranca con cada `request` exitoso (backend: 60 s entre envíos). Si el servidor responde 429 igual, se muestra su mensaje.
- **503:** la función está desactivada (backend 023 RF-07). Se muestra un aviso y el formulario queda usable para reintentar.

## 4. Pruebas

- `api.test.ts`: método, ruta y cuerpo; Bearer solo en verificación (con `fakeApi`).
- `authInterceptor.test.ts`: casos nuevos de `isAuthPath`.
- `schemas.test.ts`: código con ceros iniciales y espacios; contraseñas distintas.
- `errors.test.ts`: 400, 429, 503 y otro error.
- `EmailVerificationRow.test.tsx`, `EmailVerificationScreen.test.tsx` y `PasswordResetScreen.test.tsx`: flujos CA-01 y CA-03 a CA-07.
