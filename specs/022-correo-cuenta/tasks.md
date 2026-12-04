# Tareas 022 — Confirmación de correo y recuperación de contraseña (móvil)

- **Dueño:** MO-A · **Estado:** T001–T004 cerradas (2026-11-30); T005 espera backend 023-T015 y SMTP en staging · `[P]` = paralelizable

- [x] **T001** Base: textos, esquemas, API, errores y rutas
  - Archivos: `src/i18n/accountEmail.ts`, `src/i18n/es-MX.ts` (una línea), `src/features/account-email/{api,schemas,errors,hooks,useResendCooldown,index}.ts`, `src/features/auth/schemas.ts`, `src/lib/api/authInterceptor.ts`, `src/lib/routes.ts`, pruebas
  - Aceptación: RF-03, RF-07 y RF-08; `isAuthPath('/auth/email-verification/request')` es `false` y `/auth/password-reset/*` sigue en `true`
  - Refs: RF-03, RF-07, RF-08, CA-02

- [x] **T002** Confirmación de correo en el Perfil
  - Archivos: `src/features/account-email/components/EmailVerificationRow.tsx`, `src/features/account-email/screens/EmailVerificationScreen.tsx`, `src/app/(tabs)/perfil/{index,confirmar-correo}.tsx`, pruebas
  - Depende de: T001
  - Aceptación: CA-01, CA-04, CA-06 y CA-07 con pruebas
  - Refs: RF-01, RF-02

- [x] **T003** Recuperación de contraseña
  - Archivos: `src/features/account-email/screens/PasswordResetScreen.tsx`, `src/app/(auth)/recuperar.tsx`, `src/features/auth/screens/LoginScreen.tsx`, pruebas
  - Depende de: T001
  - Aceptación: CA-02 a CA-07 con pruebas
  - Refs: RF-04, RF-05, RF-06

- [x] **T004** Contrato y verificación local
  - Archivos: `docs/calidad/contrato-endpoints.md`, `memoria.md`
  - Depende de: T002, T003
  - Aceptación: las 4 operaciones quedan como «consumida»; `npm run typecheck`, `npm run lint` y `npm test` en verde

- [ ] **T005** Verificación en teléfono contra staging
  - **Reabierta el 2026-12-04** (se había cerrado ese día sin evidencia suficiente). Falta: capturas de CA-01 y CA-05 con un correo de demostración en `docs/evidencia/022/`.
  - Depende de: T004, backend 023-T015 y SMTP habilitado en staging
  - Aceptación: CA-01 y CA-05 con un correo de demostración; evidencia en `docs/evidencia/022/`
