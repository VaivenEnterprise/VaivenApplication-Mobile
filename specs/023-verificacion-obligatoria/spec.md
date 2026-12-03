# Spec 023 — Verificación de correo obligatoria (móvil)

- **Estado:** Aprobada por la persona el 2026-12-02 («una vez confirmado debe de enviar al login»; «primero haz los cambios»).
- **Contrato:** `../vaiven-backend/api/paths/auth.yaml` (backend 026, desplegada en staging).
- **Modifica:** móvil 022 y el registro/login de la 003.

## 1. Objetivo

Nadie entra sin verificar su correo. Flujo: **Crear cuenta → Revisa tu correo → enlace «Verificar mi correo» → Iniciar sesión**.

## 2. Requisitos

| ID | Requisito |
|---|---|
| RF-01 | Si el registro responde sin `tokens`, no se abre sesión y se muestra «Revisa tu correo» con el correo de la cuenta. |
| RF-02 | Un login o refresco con `403` y detalle `email`/`email_not_verified` no es una suspensión: el login lleva a «Revisa tu correo»; una sesión guardada se cierra. |
| RF-03 | «Revisa tu correo» permite ir al login y reenviar el enlace (`POST /auth/email-verification/resend`, sin token, una vez por minuto). |
| RF-04 | `vaiven://login?verified=1` abre el login con un aviso. El aviso es condicional («Si ya verificaste…») porque la página de enlace vencido del servidor usa la misma dirección. |
| RF-05 | Si el registro sí devuelve `tokens` (obligación apagada) sigue el paso con código de la 022. |

## 3. Criterios de aceptación

| # | Criterio |
|---|---|
| CA-01 | Registrarse sin tokens muestra «Revisa tu correo» y «Ir a iniciar sesión» lleva al login. |
| CA-02 | Entrar sin verificar (contraseña correcta) lleva a «Revisa tu correo», no a «Cuenta suspendida». |
| CA-03 | Tras abrir el enlace, la app muestra el login con el aviso y la cuenta entra. |
| CA-04 | «Reenviar correo» manda la petición sin token y respeta la espera de 60 s. |
| CA-05 | Una sesión guardada sin verificar se cierra y vuelve al login. |

## 4. Límites

- `vaiven://` solo abre la app instalada (APK/AAB). En Expo Go el botón «Abrir VAIVÉN» no regresa a la app: se vuelve a mano e «Ir a iniciar sesión».
