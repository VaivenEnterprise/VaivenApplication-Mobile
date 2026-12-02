# Spec 022 — Confirmación de correo y recuperación de contraseña (móvil)

- **Estado:** Aprobada por la persona el 2026-11-30 («necesito que los implementes»).
- **Dueño:** MO-A · **Prioridad:** P1
- **Contrato:** `../vaiven-backend/api/paths/auth.yaml` (`requestEmailVerification`, `confirmEmailVerification`, `requestPasswordReset`, `confirmPasswordReset`) y el campo `emailVerifiedAt` de `User` en `openapi.yaml`.
- **Depende de:** backend 023 (implementada; T015 «Verificar despliegue de staging» pendiente) y móvil 003.

## 1. Objetivo

Consumir las cuatro operaciones de la spec 023 del backend. Con ellas, una persona puede:

- confirmar su correo desde el Perfil;
- recuperar su contraseña desde el inicio de sesión sin tener una sesión abierta.

La confirmación es informativa: no cambia el registro, el inicio de sesión ni los permisos (backend 023 RF-02).

## 2. Historias

- **H-01 · P1** Como persona con sesión iniciada, quiero ver en mi Perfil si mi correo está confirmado y confirmarlo con un código.
- **H-02 · P1** Como persona que olvidó su contraseña, quiero pedir un código desde «Inicia sesión», elegir una contraseña nueva y volver a entrar.

## 3. Requisitos

| ID | Requisito |
|---|---|
| RF-01 | El Perfil muestra una fila «Correo» con el estado: «Confirmado» si `emailVerifiedAt` viene en `GET /me`, «Sin confirmar» si no viene. Sin confirmar, la fila abre la pantalla de confirmación; confirmado, la fila no es pulsable. |
| RF-02 | La pantalla de confirmación pide el código con `POST /auth/email-verification/request`, recibe el código de 8 dígitos y lo envía a `/confirm`. Al confirmar, refresca `GET /me`, avisa «Correo confirmado» y vuelve al Perfil. |
| RF-03 | Estas dos rutas son de sesión: viajan con `Authorization: Bearer` y se reintentan una vez tras renovar el token, como cualquier ruta protegida. Las demás rutas `/auth/*` siguen sin token. |
| RF-04 | «Inicia sesión» ofrece «¿Olvidaste tu contraseña?». Abre la recuperación, que no necesita sesión. Amplía el CA-07 de la spec 003, que excluía ese enlace porque entonces el backend no tenía recuperación. |
| RF-05 | La recuperación tiene dos pasos. Primero pide el correo y llama a `password-reset/request`. Luego pide el código, la contraseña nueva y su confirmación, y llama a `password-reset/confirm`. Al terminar avisa que ya puede iniciar sesión y lleva a «Inicia sesión». No inicia sesión por sí sola (backend 023 RF-05). |
| RF-06 | Tras pedir un código, la app siempre muestra el mismo mensaje genérico, sin afirmar que la cuenta existe (backend 023 RF-06). «Reenviar código» se habilita 60 s después de cada envío. |
| RF-07 | Errores: el 400 del paso de confirmación dice «El código no es válido o ya venció. Pide uno nuevo.»; el 429, «Demasiados intentos…»; el 503, que la función no está disponible por ahora. Los demás usan el mensaje del código de error (Art. IV). |
| RF-08 | Validación local: código de exactamente 8 dígitos (se ignoran los espacios y se conservan los ceros iniciales) y contraseña nueva de 8 a 72 caracteres, igual a su confirmación. |

| ID | No funcional |
|---|---|
| RNF-01 | Ninguna de las dos pantallas registra ni guarda el correo, el código ni la contraseña. Las dos bloquean capturas con `useSensitiveScreen()` (021-T015). |
| RNF-02 | Textos en `src/i18n/accountEmail.ts`; colores y espacios del tema; componentes de `components/` reutilizados. |
| RNF-03 | Pruebas Jest/RNTL de API, esquemas, fila y ambas pantallas; `typecheck`, `lint` y `npm test` en verde, sin bajar los umbrales. |

## 4. Criterios de aceptación

- **CA-01** Con `GET /me` sin `emailVerifiedAt`, el Perfil muestra «Sin confirmar». Tras pedir el código y confirmarlo, muestra «Confirmado».
- **CA-02** La petición de confirmación lleva `Authorization: Bearer`. Las de recuperación no la llevan.
- **CA-03** Al pedir la recuperación con cualquier correo válido, la app muestra el mensaje genérico y pasa al paso del código.
- **CA-04** Un código rechazado (400) muestra el mensaje de código inválido y conserva lo escrito.
- **CA-05** Una recuperación correcta (204) lleva a «Inicia sesión», sin sesión iniciada.
- **CA-06** Con el backend sin correo configurado (503), ambas pantallas lo explican sin romperse.
- **CA-07** «Reenviar código» está deshabilitado durante 60 s después de cada envío.

## 5. Fuera de alcance

- Hacer obligatoria la confirmación.
- Cambiar el correo.
- Abrir la app desde un enlace del correo (el backend envía un código, no un enlace).
- MFA.
- Mostrar el estado de confirmación en el perfil público.

## 6. Pendiente

- La verificación en teléfono contra staging exige backend 023-T015 y la habilitación de SMTP en staging (backend 023 §6). Hasta entonces, las rutas responden 503 y la app lo explica (CA-06).
