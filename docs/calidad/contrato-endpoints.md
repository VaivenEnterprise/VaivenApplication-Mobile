# Inventario del contrato del backend en la app (spec 021, T031)

- **Hallazgo:** C-1 («la app no consume todo el contrato y no hay inventario»).
- **Requisitos:** RF-28 y RF-29 de `specs/021-remediacion-auditoria/spec.md`; criterio CA-12.
- **Fuente:** `../vaiven-backend/api/openapi.yaml` (solo lectura, Art. IV), **79 operaciones** al 2026-12-04.
- **Prueba:** `src/__e2e__/contract-coverage.test.ts` lee el contrato sin red y falla si una operación no figura en la tabla, si figura con un estado desconocido, si una fila no existe en el contrato, si una operación `/admin/*` no está fuera de alcance o si el archivo citado de una operación consumida no existe. Sin el contrato junto al repositorio se omite con un aviso (igual que `contract.test.ts`; define `VAIVEN_OPENAPI`).

## Estados

| Estado | Significa | Qué debe decir la tercera columna |
|---|---|---|
| `consumida` | La app la llama desde `lib/api` (`request`) | El archivo `src/...` que la llama |
| `fuera de alcance móvil` | La app no la llamará; se documenta el motivo | El motivo |
| `pendiente` | Debería consumirse, pero espera una decisión o una tarea | La tarea que la desbloquea |

Al agregar una operación al contrato, la prueba falla hasta que se clasifique aquí.

## Resumen

| Estado | Operaciones |
|---|---|
| consumida | 68 |
| fuera de alcance móvil | 7 (las de administración, RF-29, y las demás que explica su fila) |
| pendiente | 4 (verificación en dos pasos del backend 019, esperan T034). Las 4 operaciones de correo del backend 023 se consumen desde la spec 022 (2026-11-30). El asistente se implementó en T032 (decisión de T020 del 2026-11-27) |

Las rutas de verificación en dos pasos (backend 019: segundo paso del `login` y alta, confirmación y baja de TOTP) **ya están en el contrato** al 2026-12-02 y figuran como pendientes: la app todavía no las implementa (T034).

## Operaciones

| Operación | Estado | Dónde / motivo |
|---|---|---|
| `GET /healthz` | consumida | `src/features/diagnostics/api/getHealth.ts` (pantalla de diagnóstico, solo desarrollo) |
| `GET /readyz` | consumida | `src/features/diagnostics/api/getHealth.ts` (pantalla de diagnóstico, solo desarrollo) |
| `GET /api/v1/meta` | consumida | `src/lib/api/serverFeatures.ts` |
| `POST /api/v1/auth/register` | consumida | `src/features/auth/api.ts` |
| `POST /api/v1/auth/login` | consumida | `src/features/auth/api.ts` |
| `POST /api/v1/auth/login/mfa` | pendiente | 021-T034 (identidad fuerte, backend 019): segundo paso del `login` |
| `POST /api/v1/auth/refresh` | consumida | `src/features/auth/api.ts` |
| `POST /api/v1/auth/logout` | consumida | `src/features/auth/api.ts` |
| `POST /api/v1/auth/email-verification/request` | consumida | `src/features/account-email/api.ts` (spec 022) |
| `POST /api/v1/auth/email-verification/confirm` | consumida | `src/features/account-email/api.ts` (spec 022) |
| `GET /api/v1/auth/email-verification/link` | fuera de alcance móvil | Lo abre el navegador desde el correo; regresa con `vaiven://login?verified=1` (spec 023) |
| `POST /api/v1/auth/email-verification/resend` | consumida | `src/features/account-email/api.ts` (spec 023) |
| `POST /api/v1/auth/password-reset/request` | consumida | `src/features/account-email/api.ts` (spec 022) |
| `POST /api/v1/auth/password-reset/confirm` | consumida | `src/features/account-email/api.ts` (spec 022) |
| `GET /api/v1/me` | consumida | `src/features/profile/api.ts` |
| `PATCH /api/v1/me` | consumida | `src/features/profile/api.ts` |
| `DELETE /api/v1/me` | consumida | `src/features/profile/api.ts` |
| `POST /api/v1/me/mfa/totp` | pendiente | 021-T034 (identidad fuerte, backend 019): iniciar la verificación en dos pasos |
| `DELETE /api/v1/me/mfa/totp` | pendiente | 021-T034 (identidad fuerte, backend 019): desactivarla |
| `POST /api/v1/me/mfa/totp/confirm` | pendiente | 021-T034 (identidad fuerte, backend 019): confirmar el alta |
| `GET /api/v1/users/{id}` | consumida | `src/features/profile/api.ts` |
| `POST /api/v1/ai/listing-suggestions` | consumida | `src/features/ai-suggestions/api.ts` |
| `POST /api/v1/ai/assistant/messages` | consumida | `src/features/ai-suggestions/api.ts` (asistente de proyectos, T032) |
| `DELETE /api/v1/ai/assistant/conversations/{id}` | consumida | `src/features/ai-suggestions/api.ts` (asistente de proyectos, T032) |
| `GET /api/v1/recommendations` | consumida | `src/features/recommendations/api.ts` |
| `POST /api/v1/recommendations/events` | consumida | `src/features/recommendations/api.ts` |
| `DELETE /api/v1/recommendations/history` | consumida | `src/features/recommendations/api.ts` |
| `POST /api/v1/uploads/signature` | consumida | `src/features/images/api.ts` |
| `GET /api/v1/items` | consumida | `src/features/search/api.ts` |
| `POST /api/v1/items` | consumida | `src/features/items/api.ts` |
| `GET /api/v1/items/price-suggestion` | consumida | `src/features/items/api.ts` |
| `GET /api/v1/items/{id}` | consumida | `src/features/items/api.ts` |
| `PATCH /api/v1/items/{id}` | consumida | `src/features/items/api.ts` |
| `DELETE /api/v1/items/{id}` | consumida | `src/features/items/api.ts` |
| `POST /api/v1/items/{id}/pause` | consumida | `src/features/items/api.ts` |
| `POST /api/v1/items/{id}/resume` | consumida | `src/features/items/api.ts` |
| `GET /api/v1/me/items` | consumida | `src/features/items/api.ts` |
| `GET /api/v1/categories` | consumida | `src/features/items/api.ts` |
| `GET /api/v1/items/{id}/quote` | consumida | `src/features/bookings/api.ts` |
| `POST /api/v1/bookings` | consumida | `src/features/bookings/api.ts` |
| `GET /api/v1/bookings/{id}` | consumida | `src/features/bookings/api.ts` |
| `GET /api/v1/me/bookings` | consumida | `src/features/bookings/api.ts` |
| `POST /api/v1/bookings/{id}/accept` | consumida | `src/features/bookings/api.ts` |
| `POST /api/v1/bookings/{id}/reject` | consumida | `src/features/bookings/api.ts` |
| `POST /api/v1/bookings/{id}/cancel` | consumida | `src/features/bookings/api.ts` |
| `POST /api/v1/bookings/{id}/meeting-point` | consumida | `src/features/bookings/api.ts` |
| `GET /api/v1/conversations` | consumida | `src/features/chat/api.ts` |
| `GET /api/v1/conversations/unread-count` | consumida | `src/features/chat/api.ts` |
| `GET /api/v1/conversations/{id}/messages` | consumida | `src/features/chat/api.ts` |
| `POST /api/v1/conversations/{id}/messages` | consumida | `src/features/chat/api.ts` |
| `POST /api/v1/conversations/{id}/read` | consumida | `src/features/chat/api.ts` |
| `PUT /api/v1/bookings/{id}/delivery/evidence` | consumida | `src/features/handover/api.ts` |
| `POST /api/v1/bookings/{id}/delivery/qr` | consumida | `src/features/handover/api.ts` |
| `POST /api/v1/bookings/{id}/delivery/confirm` | consumida | `src/features/handover/api.ts` |
| `GET /api/v1/bookings/{id}/delivery` | consumida | `src/features/handover/api.ts` |
| `PUT /api/v1/bookings/{id}/return/evidence` | consumida | `src/features/handover/api.ts` |
| `POST /api/v1/bookings/{id}/return/qr` | consumida | `src/features/handover/api.ts` |
| `POST /api/v1/bookings/{id}/return/confirm` | consumida | `src/features/handover/api.ts` |
| `GET /api/v1/bookings/{id}/return` | consumida | `src/features/handover/api.ts` |
| `POST /api/v1/bookings/{id}/payments/{stage}/report` | consumida | `src/features/handover/api.ts` |
| `POST /api/v1/bookings/{id}/payments/{stage}/confirm` | consumida | `src/features/handover/api.ts` |
| `POST /api/v1/bookings/{id}/ratings` | consumida | `src/features/ratings/api.ts` |
| `GET /api/v1/bookings/{id}/rating-status` | consumida | `src/features/ratings/api.ts` |
| `GET /api/v1/users/{id}/ratings` | consumida | `src/features/ratings/api.ts` |
| `POST /api/v1/bookings/{id}/incidents` | consumida | `src/features/incidents/api.ts` |
| `GET /api/v1/incidents/{id}` | consumida | `src/features/incidents/api.ts` |
| `GET /api/v1/me/incidents` | consumida | `src/features/incidents/api.ts` |
| `GET /api/v1/admin/incidents` | fuera de alcance móvil | Back-office de moderación (RF-29, P-14): la app no incluye pantallas de administración |
| `POST /api/v1/admin/incidents/{id}/notes` | fuera de alcance móvil | Back-office de moderación (RF-29, P-14): la app no incluye pantallas de administración |
| `POST /api/v1/admin/incidents/{id}/close` | fuera de alcance móvil | Back-office de moderación (RF-29, P-14): la app no incluye pantallas de administración |
| `POST /api/v1/admin/users/{id}/sanctions` | fuera de alcance móvil | Back-office de moderación (RF-29, P-14): la app no incluye pantallas de administración |
| `GET /api/v1/me/notifications` | consumida | `src/features/notifications/api.ts` |
| `GET /api/v1/me/notifications/unread-count` | consumida | `src/features/notifications/api.ts` |
| `POST /api/v1/me/notifications/read` | consumida | `src/features/notifications/api.ts` |
| `POST /api/v1/me/push-tokens` | consumida | `src/features/notifications/api.ts` |
| `DELETE /api/v1/me/push-tokens` | consumida | `src/features/notifications/api.ts` |
| `POST /api/v1/reports` | consumida | `src/features/reports/api.ts` |
| `GET /api/v1/admin/reports` | fuera de alcance móvil | Back-office de moderación (RF-29, P-14): la app no incluye pantallas de administración |
| `POST /api/v1/admin/reports/{id}/resolve` | fuera de alcance móvil | Back-office de moderación (RF-29, P-14): la app no incluye pantallas de administración |
