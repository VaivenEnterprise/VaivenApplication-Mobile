Actualizado el 2026-12-04 (spec 021-T038). Se anexa tal cual al final de `pantallas.md` cada vez que se regenera.

**Pruebas que el script no ve por importación**

- Incidencias (`MyIncidentsScreen`, `IncidentDetailScreen`, `ReportIncidentScreen`): las pruebas unitarias son tres bloques `describe` propios dentro de `incidents/screens/screens.test.tsx`; `HomeScreen` en `home/home.test.tsx` y `EditItemScreen` en `items/screens/ItemFormScreen.test.tsx`.

**Columna «Seguridad»**

Cada pantalla con endpoints tiene una prueba `*.security.test.tsx` que la monta. Además siguen las pruebas transversales (cliente de API, sesión, configuración, imágenes, push y reglas estáticas). Una prueba por pantalla comprueba controles concretos; no equivale a una auditoría de seguridad de esa pantalla.

**No medido en esta matriz:** la suite de dispositivo (`.maestro/`) y la verificación manual en Expo Go.

**Alcance de la matriz (spec 021-T004, ampliado en 021-T009)**

La matriz incluye los endpoints que llegan por *slots* (marcados *(slot)*): los registrados con `slots.register(...)` en el detalle de la reserva y los que la ruta conecta con props `render…`.
