# Plan 024

- **Dependencias nuevas:** ninguna.

| Archivo | Cambio |
|---|---|
| `features/demo/` | `DemoScreen` y datos fijos |
| `app/(auth)/demo.tsx`, `app/index.tsx` | Ruta y redirección de la raíz |
| `features/auth/session.tsx` | `sessionEnded` |
| `features/auth/screens/LoginScreen.tsx` | Aviso con `?from=demo` |
| `features/home/index.ts`, `lib/routes.ts`, `i18n/demo.ts` | API pública, rutas y textos |
| `.maestro/_shared/pasar-demo.yaml` y flujos | Pasar las vistas en las pruebas en teléfono |
