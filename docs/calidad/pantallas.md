# Matriz de pantallas, endpoints y pruebas

Generada por `node scripts/screens-report.mjs` el 2026-12-04. Solo lectura del código.

Endpoints = rutas literales de `request(...)` en los archivos que alimentan la pantalla: todo su feature (hooks y `api.ts`) y, de otros features que monta, solo el archivo importado y sus `api`/`hooks`; la sesión (`auth`) no cuenta. Es una cota superior: un hook de feature puede traer endpoints que esa pantalla no llama; no cuenta los accesos directos a servicios de terceros (p. ej. la subida de imágenes a Cloudinary). Pruebas = archivos de prueba cuyo cierre de importaciones incluye la pantalla; el tipo sale del nombre del archivo (spec 016, P-02).

## Pantallas

| Pantalla | Ruta(s) | Endpoints | Unitaria | Integración | Seguridad |
|---|---|---|---|---|---|
| `CheckEmailScreen.tsx` | `(auth)/confirmar-correo.tsx` | `POST /auth/email-verification/confirm`<br>`POST /auth/email-verification/request`<br>`POST /auth/email-verification/resend`<br>`POST /auth/password-reset/confirm`<br>`POST /auth/password-reset/request` | `CheckEmailScreen.test.tsx` | `session.integration.test.tsx` | `screens.security.test.tsx` |
| `EmailVerificationScreen.tsx` | `(auth)/confirmar-correo.tsx`, `(tabs)/perfil/confirmar-correo.tsx` | `POST /auth/email-verification/confirm`<br>`POST /auth/email-verification/request`<br>`POST /auth/email-verification/resend`<br>`POST /auth/password-reset/confirm`<br>`POST /auth/password-reset/request` | `EmailVerificationScreen.test.tsx` | `session.integration.test.tsx` | `screens.security.test.tsx` |
| `PasswordResetScreen.tsx` | `(auth)/recuperar.tsx` | `POST /auth/email-verification/confirm`<br>`POST /auth/email-verification/request`<br>`POST /auth/email-verification/resend`<br>`POST /auth/password-reset/confirm`<br>`POST /auth/password-reset/request` | `PasswordResetScreen.test.tsx` | `passwordReset.integration.test.tsx` | `screens.security.test.tsx` |
| `AssistantScreen.tsx` | `asistente.tsx` | `DELETE /ai/assistant/conversations/{}`<br>`POST /ai/assistant/messages`<br>`POST /ai/listing-suggestions` | `assistant.test.tsx` | `flow.test.tsx` | `AssistantScreen.security.test.tsx` |
| `LockScreen.tsx` | — | — | `EmailVerificationRow.test.tsx`, `CheckEmailScreen.test.tsx`, `EmailVerificationScreen.test.tsx`, `assistant.test.tsx`, `useListingSuggestion.test.tsx`, `LoginScreen.test.tsx`, `RegisterScreen.test.tsx`, `RestoringScreen.test.tsx`, `session.test.tsx`, `actions.test.tsx`, `pickers.test.tsx`, `RequestButton.test.tsx`, `ActivityScreen.test.tsx`, `BookingDetailScreen.test.tsx`, `RequestScreen.test.tsx`, `api.test.tsx`, `components.test.tsx`, `OpenChatButton.test.tsx`, `format.test.ts`, `index.test.ts`, `merge.test.ts`, `ChatScreen.test.tsx`, `ConversationsScreen.test.tsx`, `useUnreadBadge.test.tsx`, `rootRedirect.test.tsx`, `DemoScreen.test.tsx`, `api.test.tsx`, `LateBanner.test.tsx`, `PaymentsSection.test.tsx`, `StageSection.test.tsx`, `Timeline.test.tsx`, `qr.test.ts`, `roles.test.ts`, `EvidenceScreen.test.tsx`, `QrScreen.test.tsx`, `ScanScreen.test.tsx`, `stageState.test.ts`, `home.test.tsx`, `api.test.tsx`, `rules.test.ts`, `screens.test.tsx`, `components.test.tsx`, `ItemDetailScreen.test.tsx`, `ItemFormScreen.test.tsx`, `MyItemsScreen.test.tsx`, `NotificationsBootstrap.test.tsx`, `EditProfileScreen.test.tsx`, `ProfileScreen.test.tsx`, `PublicProfileScreen.test.tsx`, `ProjectScreen.test.tsx`, `api.test.tsx`, `components.test.tsx`, `components.test.tsx`, `hooks.test.ts`, `cards.test.ts`, `components.test.tsx`, `filters.test.tsx`, `filters.test.ts`, `hooks.test.tsx`, `location.test.tsx`, `ExploreScreen.test.tsx`, `serverFeatures.test.tsx`, `AppProviders.test.tsx`, `a11y.test.tsx` | `passwordReset.integration.test.tsx`, `flow.test.tsx`, `register.integration.test.tsx`, `restoring.integration.test.tsx`, `suspended.integration.test.tsx`, `session.integration.test.tsx`, `bookings.integration.test.tsx`, `chat.integration.test.tsx`, `handover.integration.test.tsx`, `editItem.integration.test.tsx`, `items.integration.test.tsx`, `notifications.integration.test.tsx`, `profile.integration.test.tsx`, `trust.integration.test.tsx`, `flow.test.tsx`, `reports.wiring.test.tsx`, `search.integration.test.tsx`, `navigation.integration.test.tsx`, `contract.test.ts`, `journey.integration.test.tsx` | `screens.security.test.tsx`, `AssistantScreen.security.test.tsx`, `LoginScreen.security.test.tsx`, `RegisterScreen.security.test.tsx`, `RestoringScreen.security.test.tsx`, `session.security.test.tsx`, `sessionProtection.security.test.tsx`, `screens.security.test.tsx`, `ChatScreen.security.test.tsx`, `ConversationsScreen.security.test.tsx`, `DemoScreen.security.test.tsx`, `screens.security.test.tsx`, `home.security.test.tsx`, `screens.security.test.tsx`, `screens.security.test.tsx`, `deleteAccount.security.test.tsx`, `EditProfileScreen.security.test.tsx`, `screens.security.test.tsx`, `ProjectScreen.security.test.tsx`, `ExploreScreen.security.test.tsx` |
| `LoginScreen.tsx` | `(auth)/login.tsx` | `DELETE /me`<br>`GET /me`<br>`GET /users/{}`<br>`PATCH /me`<br>`POST /auth/login`<br>`POST /auth/logout`<br>`POST /auth/refresh`<br>`POST /auth/register` | `LoginScreen.test.tsx`, `a11y.test.tsx` | `passwordReset.integration.test.tsx`, `session.integration.test.tsx`, `profile.integration.test.tsx`, `navigation.integration.test.tsx` | `LoginScreen.security.test.tsx` |
| `RegisterScreen.tsx` | `(auth)/register.tsx` | `DELETE /me`<br>`GET /me`<br>`GET /users/{}`<br>`PATCH /me`<br>`POST /auth/login`<br>`POST /auth/logout`<br>`POST /auth/refresh`<br>`POST /auth/register` | `RegisterScreen.test.tsx` | `register.integration.test.tsx`, `navigation.integration.test.tsx` | `RegisterScreen.security.test.tsx` |
| `RestoringScreen.tsx` | — | `DELETE /me`<br>`GET /me`<br>`GET /users/{}`<br>`PATCH /me`<br>`POST /auth/login`<br>`POST /auth/logout`<br>`POST /auth/refresh`<br>`POST /auth/register` | `RestoringScreen.test.tsx` | `restoring.integration.test.tsx` | `RestoringScreen.security.test.tsx` |
| `SuspendedScreen.tsx` | — | — | `SuspendedScreen.test.tsx` | `suspended.integration.test.tsx` | `SuspendedScreen.security.test.tsx` |
| `ActivityScreen.tsx` | `(tabs)/actividad/index.tsx` | `GET /bookings/{}`<br>`GET /items/{}/quote`<br>`GET /me/bookings`<br>`POST /bookings`<br>`POST /bookings/{}/accept`<br>`POST /bookings/{}/cancel`<br>`POST /bookings/{}/meeting-point`<br>`POST /bookings/{}/reject` | `ActivityScreen.test.tsx` | `bookings.integration.test.tsx`, `navigation.integration.test.tsx` | `screens.security.test.tsx` |
| `BookingDetailScreen.tsx` | `reserva/[id].tsx` | `GET /bookings/{}`<br>`GET /items/{}/quote`<br>`GET /me/bookings`<br>`POST /bookings`<br>`POST /bookings/{}/accept`<br>`POST /bookings/{}/cancel`<br>`POST /bookings/{}/meeting-point`<br>`POST /bookings/{}/reject`<br>`GET /bookings/{}/rating-status` *(slot)*<br>`GET /bookings/{}/{}` *(slot)*<br>`GET /conversations` *(slot)*<br>`GET /conversations/unread-count` *(slot)*<br>`GET /conversations/{}/messages` *(slot)*<br>`GET /incidents/{}` *(slot)*<br>`GET /me/incidents` *(slot)*<br>`GET /users/{}/ratings` *(slot)*<br>`POST /bookings/{}/incidents` *(slot)*<br>`POST /bookings/{}/payments/{}/confirm` *(slot)*<br>`POST /bookings/{}/payments/{}/report` *(slot)*<br>`POST /bookings/{}/ratings` *(slot)*<br>`POST /bookings/{}/{}/confirm` *(slot)*<br>`POST /bookings/{}/{}/qr` *(slot)*<br>`POST /conversations/{}/messages` *(slot)*<br>`POST /conversations/{}/read` *(slot)*<br>`PUT /bookings/{}/{}/evidence` *(slot)* | `BookingDetailScreen.test.tsx` | `bookings.integration.test.tsx`, `chat.integration.test.tsx`, `handover.integration.test.tsx`, `trust.integration.test.tsx`, `navigation.integration.test.tsx`, `journey.integration.test.tsx` | `screens.security.test.tsx` |
| `RequestScreen.tsx` | `solicitar/[itemId].tsx` | `GET /bookings/{}`<br>`GET /items/{}/quote`<br>`GET /me/bookings`<br>`POST /bookings`<br>`POST /bookings/{}/accept`<br>`POST /bookings/{}/cancel`<br>`POST /bookings/{}/meeting-point`<br>`POST /bookings/{}/reject` | `RequestScreen.test.tsx`, `a11y.test.tsx` | `bookings.integration.test.tsx`, `journey.integration.test.tsx` | `screens.security.test.tsx` |
| `ChatScreen.tsx` | `chat/[id].tsx` | `GET /conversations`<br>`GET /conversations/unread-count`<br>`GET /conversations/{}/messages`<br>`POST /conversations/{}/messages`<br>`POST /conversations/{}/read`<br>`POST /reports` *(slot)* | `ChatScreen.test.tsx`, `a11y.test.tsx` | `chat.integration.test.tsx`, `reports.wiring.test.tsx`, `navigation.integration.test.tsx` | `ChatScreen.security.test.tsx` |
| `ConversationsScreen.tsx` | `(tabs)/mensajes/index.tsx` | `GET /conversations`<br>`GET /conversations/unread-count`<br>`GET /conversations/{}/messages`<br>`POST /conversations/{}/messages`<br>`POST /conversations/{}/read` | `ConversationsScreen.test.tsx` | `chat.integration.test.tsx`, `navigation.integration.test.tsx` | `ConversationsScreen.security.test.tsx` |
| `DemoScreen.tsx` | `(auth)/demo.tsx` | — | `DemoScreen.test.tsx`, `a11y.test.tsx` | `navigation.integration.test.tsx` | `DemoScreen.security.test.tsx` |
| `EvidenceScreen.tsx` | `entrega/[bookingId]/evidencia.tsx` | `GET /bookings/{}/{}`<br>`POST /bookings/{}/payments/{}/confirm`<br>`POST /bookings/{}/payments/{}/report`<br>`POST /bookings/{}/{}/confirm`<br>`POST /bookings/{}/{}/qr`<br>`PUT /bookings/{}/{}/evidence` | `EvidenceScreen.test.tsx` | `handover.integration.test.tsx`, `journey.integration.test.tsx` | `screens.security.test.tsx` |
| `QrScreen.tsx` | `entrega/[bookingId]/qr.tsx` | `GET /bookings/{}/{}`<br>`POST /bookings/{}/payments/{}/confirm`<br>`POST /bookings/{}/payments/{}/report`<br>`POST /bookings/{}/{}/confirm`<br>`POST /bookings/{}/{}/qr`<br>`PUT /bookings/{}/{}/evidence` | `QrScreen.test.tsx` | `handover.integration.test.tsx`, `journey.integration.test.tsx` | `screens.security.test.tsx` |
| `ScanScreen.tsx` | `entrega/[bookingId]/escanear.tsx` | `GET /bookings/{}/{}`<br>`POST /bookings/{}/payments/{}/confirm`<br>`POST /bookings/{}/payments/{}/report`<br>`POST /bookings/{}/{}/confirm`<br>`POST /bookings/{}/{}/qr`<br>`PUT /bookings/{}/{}/evidence` | `ScanScreen.test.tsx` | `handover.integration.test.tsx`, `journey.integration.test.tsx` | `screens.security.test.tsx` |
| `HomeScreen.tsx` | `(tabs)/inicio/index.tsx` | `DELETE /me`<br>`GET /items`<br>`GET /me`<br>`GET /users/{}`<br>`PATCH /me`<br>`DELETE /ai/assistant/conversations/{}` *(slot)*<br>`GET /conversations` *(slot)*<br>`GET /conversations/unread-count` *(slot)*<br>`GET /conversations/{}/messages` *(slot)*<br>`GET /meta` *(slot)*<br>`POST /ai/assistant/messages` *(slot)*<br>`POST /ai/listing-suggestions` *(slot)*<br>`POST /conversations/{}/messages` *(slot)*<br>`POST /conversations/{}/read` *(slot)* | `home.test.tsx` | `session.integration.test.tsx`, `chat.integration.test.tsx`, `navigation.integration.test.tsx` | `home.security.test.tsx` |
| `IncidentDetailScreen.tsx` | `incidencia/[id].tsx` | `GET /incidents/{}`<br>`GET /me/incidents`<br>`POST /bookings/{}/incidents` | `screens.test.tsx` | `trust.integration.test.tsx` | `screens.security.test.tsx` |
| `MyIncidentsScreen.tsx` | `incidencias.tsx` | `GET /incidents/{}`<br>`GET /me/incidents`<br>`POST /bookings/{}/incidents` | `screens.test.tsx` | `trust.integration.test.tsx` | `screens.security.test.tsx` |
| `ReportIncidentScreen.tsx` | `incidencia/nueva/[bookingId].tsx` | `GET /incidents/{}`<br>`GET /me/incidents`<br>`POST /bookings/{}/incidents` | `screens.test.tsx` | `trust.integration.test.tsx` | `screens.security.test.tsx` |
| `EditItemScreen.tsx` | `objeto/[id]/editar.tsx` | `DELETE /items/{}`<br>`GET /categories`<br>`GET /items/price-suggestion`<br>`GET /items/{}`<br>`GET /me/items`<br>`PATCH /items/{}`<br>`POST /items`<br>`POST /items/{}/pause`<br>`POST /items/{}/resume` | `ItemFormScreen.test.tsx`, `a11y.test.tsx` | `bookings.integration.test.tsx`, `editItem.integration.test.tsx`, `search.integration.test.tsx`, `navigation.integration.test.tsx` | `screens.security.test.tsx` |
| `ItemDetailScreen.tsx` | `objeto/[id].tsx` | `DELETE /items/{}`<br>`GET /categories`<br>`GET /items/price-suggestion`<br>`GET /items/{}`<br>`GET /me/items`<br>`PATCH /items/{}`<br>`POST /items`<br>`POST /items/{}/pause`<br>`POST /items/{}/resume`<br>`DELETE /recommendations/history` *(slot)*<br>`GET /bookings/{}` *(slot)*<br>`GET /items/{}/quote` *(slot)*<br>`GET /me/bookings` *(slot)*<br>`GET /meta` *(slot)*<br>`GET /recommendations` *(slot)*<br>`POST /bookings` *(slot)*<br>`POST /bookings/{}/accept` *(slot)*<br>`POST /bookings/{}/cancel` *(slot)*<br>`POST /bookings/{}/meeting-point` *(slot)*<br>`POST /bookings/{}/reject` *(slot)*<br>`POST /recommendations/events` *(slot)*<br>`POST /reports` *(slot)* | `ItemDetailScreen.test.tsx`, `a11y.test.tsx` | `bookings.integration.test.tsx`, `editItem.integration.test.tsx`, `items.integration.test.tsx`, `notifications.integration.test.tsx`, `flow.test.tsx`, `reports.wiring.test.tsx`, `search.integration.test.tsx`, `navigation.integration.test.tsx` | `screens.security.test.tsx` |
| `ItemFormScreen.tsx` | `(tabs)/mis-objetos/nuevo.tsx` | `DELETE /items/{}`<br>`GET /categories`<br>`GET /items/price-suggestion`<br>`GET /items/{}`<br>`GET /me/items`<br>`PATCH /items/{}`<br>`POST /items`<br>`POST /items/{}/pause`<br>`POST /items/{}/resume`<br>`DELETE /ai/assistant/conversations/{}` *(slot)*<br>`GET /meta` *(slot)*<br>`POST /ai/assistant/messages` *(slot)*<br>`POST /ai/listing-suggestions` *(slot)* | `ItemFormScreen.test.tsx` | `flow.test.tsx`, `items.integration.test.tsx`, `navigation.integration.test.tsx` | `screens.security.test.tsx` |
| `MyItemsScreen.tsx` | `(tabs)/mis-objetos/index.tsx` | `DELETE /items/{}`<br>`GET /categories`<br>`GET /items/price-suggestion`<br>`GET /items/{}`<br>`GET /me/items`<br>`PATCH /items/{}`<br>`POST /items`<br>`POST /items/{}/pause`<br>`POST /items/{}/resume` | `MyItemsScreen.test.tsx` | `editItem.integration.test.tsx`, `items.integration.test.tsx`, `navigation.integration.test.tsx` | `screens.security.test.tsx` |
| `NotificationsScreen.tsx` | `notificaciones.tsx` | `DELETE /me/push-tokens`<br>`GET /me/notifications`<br>`GET /me/notifications/unread-count`<br>`POST /me/notifications/read`<br>`POST /me/push-tokens` | `NotificationsScreen.test.tsx` | `notifications.integration.test.tsx` | `NotificationsScreen.security.test.tsx` |
| `EditProfileScreen.tsx` | `(tabs)/perfil/editar.tsx` | `DELETE /me`<br>`GET /me`<br>`GET /users/{}`<br>`PATCH /me` | `EditProfileScreen.test.tsx` | `profile.integration.test.tsx` | `EditProfileScreen.security.test.tsx` |
| `ProfileScreen.tsx` | `(tabs)/perfil/index.tsx` | `DELETE /me`<br>`GET /me`<br>`GET /users/{}`<br>`PATCH /me`<br>`DELETE /me/push-tokens` *(slot)*<br>`DELETE /recommendations/history` *(slot)*<br>`GET /bookings/{}/rating-status` *(slot)*<br>`GET /incidents/{}` *(slot)*<br>`GET /me/incidents` *(slot)*<br>`GET /me/notifications` *(slot)*<br>`GET /me/notifications/unread-count` *(slot)*<br>`GET /meta` *(slot)*<br>`GET /recommendations` *(slot)*<br>`GET /users/{}/ratings` *(slot)*<br>`POST /auth/email-verification/confirm` *(slot)*<br>`POST /auth/email-verification/request` *(slot)*<br>`POST /auth/email-verification/resend` *(slot)*<br>`POST /auth/password-reset/confirm` *(slot)*<br>`POST /auth/password-reset/request` *(slot)*<br>`POST /bookings/{}/incidents` *(slot)*<br>`POST /bookings/{}/ratings` *(slot)*<br>`POST /me/notifications/read` *(slot)*<br>`POST /me/push-tokens` *(slot)*<br>`POST /recommendations/events` *(slot)* | `ProfileScreen.test.tsx`, `a11y.test.tsx` | `profile.integration.test.tsx`, `trust.integration.test.tsx`, `flow.test.tsx`, `navigation.integration.test.tsx` | `screens.security.test.tsx` |
| `PublicProfileScreen.tsx` | `usuario/[id].tsx` | `DELETE /me`<br>`GET /me`<br>`GET /users/{}`<br>`PATCH /me`<br>`GET /bookings/{}/rating-status` *(slot)*<br>`GET /users/{}/ratings` *(slot)*<br>`POST /bookings/{}/ratings` *(slot)*<br>`POST /reports` *(slot)* | `PublicProfileScreen.test.tsx` | `trust.integration.test.tsx`, `reports.wiring.test.tsx` | `screens.security.test.tsx` |
| `ProjectScreen.tsx` | `proyecto/[id].tsx` | `GET /items` | `assistant.test.tsx`, `ProjectScreen.test.tsx` | `flow.test.tsx`, `search.integration.test.tsx`, `navigation.integration.test.tsx` | `AssistantScreen.security.test.tsx`, `ProjectScreen.security.test.tsx` |
| `ExploreScreen.tsx` | `(tabs)/explorar/index.tsx` | `GET /items`<br>`DELETE /recommendations/history` *(slot)*<br>`GET /meta` *(slot)*<br>`GET /recommendations` *(slot)*<br>`POST /recommendations/events` *(slot)* | `ExploreScreen.test.tsx`, `a11y.test.tsx` | `flow.test.tsx`, `search.integration.test.tsx`, `navigation.integration.test.tsx` | `ExploreScreen.security.test.tsx` |

## Rutas

| Ruta | Pantalla |
|---|---|
| `(auth)/confirmar-correo.tsx` | `CheckEmailScreen.tsx` |
| `(auth)/demo.tsx` | `DemoScreen.tsx` |
| `(auth)/login.tsx` | `LoginScreen.tsx` |
| `(auth)/recuperar.tsx` | `PasswordResetScreen.tsx` |
| `(auth)/register.tsx` | `RegisterScreen.tsx` |
| `(dev)/diagnostico.tsx` | — (sin pantalla propia) |
| `(tabs)/actividad/index.tsx` | `ActivityScreen.tsx` |
| `(tabs)/explorar/index.tsx` | `ExploreScreen.tsx` |
| `(tabs)/inicio/index.tsx` | `HomeScreen.tsx` |
| `(tabs)/mensajes/index.tsx` | `ConversationsScreen.tsx` |
| `(tabs)/mis-objetos/index.tsx` | `MyItemsScreen.tsx` |
| `(tabs)/mis-objetos/nuevo.tsx` | `ItemFormScreen.tsx` |
| `(tabs)/perfil/confirmar-correo.tsx` | `EmailVerificationScreen.tsx` |
| `(tabs)/perfil/editar.tsx` | `EditProfileScreen.tsx` |
| `(tabs)/perfil/index.tsx` | `ProfileScreen.tsx` |
| `+not-found.tsx` | — (sin pantalla propia) |
| `asistente.tsx` | `AssistantScreen.tsx` |
| `chat/[id].tsx` | `ChatScreen.tsx` |
| `entrega/[bookingId]/escanear.tsx` | `ScanScreen.tsx` |
| `entrega/[bookingId]/evidencia.tsx` | `EvidenceScreen.tsx` |
| `entrega/[bookingId]/qr.tsx` | `QrScreen.tsx` |
| `incidencia/[id].tsx` | `IncidentDetailScreen.tsx` |
| `incidencia/nueva/[bookingId].tsx` | `ReportIncidentScreen.tsx` |
| `incidencias.tsx` | `MyIncidentsScreen.tsx` |
| `index.tsx` | — (sin pantalla propia) |
| `notificaciones.tsx` | `NotificationsScreen.tsx` |
| `objeto/[id].tsx` | `ItemDetailScreen.tsx` |
| `objeto/[id]/editar.tsx` | `EditItemScreen.tsx` |
| `proyecto/[id].tsx` | `ProjectScreen.tsx` |
| `reserva/[id].tsx` | `BookingDetailScreen.tsx` |
| `solicitar/[itemId].tsx` | `RequestScreen.tsx` |
| `usuario/[id].tsx` | `PublicProfileScreen.tsx` |

## Huecos (pantallas con endpoints)

- **unitarias:** ninguna sin prueba
- **integración:** ninguna sin prueba
- **seguridad:** ninguna sin prueba
- **Sin endpoints y sin prueba unitaria:** ninguna

## Slots y asistente de proyectos (spec 021-T009)

Los endpoints marcados *(slot)* llegan por los puntos de extensión: lo que otras features registran con `slots.register(...)` en el detalle de la reserva y lo que la ruta que monta la pantalla le conecta (`renderActions`, `renderOwnerExtras`, `renderFormExtras`…). Es una cota superior.

Registros de *slots*:

- `chat ← OpenChatButton`
- `deliveryAndPayments ← HandoverSection`
- `ratingsAndIncidents ← RateBookingCard`
- `ratingsAndIncidents ← TrustSection`

Asistente de proyectos (`/ai/assistant/*`):

- `POST /ai/assistant/messages`: **consumido** por la app.
- `DELETE /ai/assistant/conversations/{}`: **consumido** por la app.

## Contraste con el contrato del backend

Todos los endpoints de la matriz existen en `api/openapi.yaml`.

## Notas de revisión manual

Actualizado el 2026-12-04 (spec 021-T038). Se anexa tal cual al final de `pantallas.md` cada vez que se regenera.

**Pruebas que el script no ve por importación**

- Incidencias (`MyIncidentsScreen`, `IncidentDetailScreen`, `ReportIncidentScreen`): las pruebas unitarias son tres bloques `describe` propios dentro de `incidents/screens/screens.test.tsx`; `HomeScreen` en `home/home.test.tsx` y `EditItemScreen` en `items/screens/ItemFormScreen.test.tsx`.

**Columna «Seguridad»**

Cada pantalla con endpoints tiene una prueba `*.security.test.tsx` que la monta. Además siguen las pruebas transversales (cliente de API, sesión, configuración, imágenes, push y reglas estáticas). Una prueba por pantalla comprueba controles concretos; no equivale a una auditoría de seguridad de esa pantalla.

**No medido en esta matriz:** la suite de dispositivo (`.maestro/`) y la verificación manual en Expo Go.

**Alcance de la matriz (spec 021-T004, ampliado en 021-T009)**

La matriz incluye los endpoints que llegan por *slots* (marcados *(slot)*): los registrados con `slots.register(...)` en el detalle de la reserva y los que la ruta conecta con props `render…`.
