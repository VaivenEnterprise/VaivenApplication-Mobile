# Evidencia en dispositivo — 2026-12-04

## Corrida vigente, reproducible desde el repositorio

- `docs/calidad/dispositivo/informe-cuenta-2026-12-04T18-02-37-836Z.xml` (JUnit, SM-A576B, Expo Go, **7/7**: flujos 01, 02, 04, 05, 06, 07 y el recorrido de solo lectura 10) y `capturas-cuenta-2026-12-04T18-02-37-836Z/`, generados con `npm run test:device:cuenta`.
- **Comando:** definir `E2E_EMAIL` y `E2E_PASSWORD` de una cuenta existente solo en esa terminal y correr `npm run test:device:cuenta -- --modo expo-go --link exp://127.0.0.1:8081` (o `--modo apk`). Nunca ejecuta 00 ni 09.
- **Recorrido 10** (`.maestro/cuenta/10-recorrido.yaml`): actividad, avisos, incidencias, mensajes y mis objetos, sin escribir nada. La captura de avisos salió en negro y no se guarda.
- **No se corrieron:** 00, 03, 08 y 09.

## Primera corrida del día (historia)

- **Teléfono:** Samsung SM-A576B, Expo Go por USB, API `https://vaiven-api.westus2.cloudapp.azure.com:8443`.
- **Informe:** `informe-2026-12-04.xml` (JUnit de Maestro 2.13.0): **6/6 en verde** (01 login, 02 explorar, 04 sesión persiste, 05 publicar y eliminar, 06 historial de recomendaciones, 07 cerrar sesión).
- **Cómo se corrió:** un script local que ejecuta esos seis flujos juntos con una cuenta de prueba existente, sobre una copia temporal de `.maestro/`: `01` sin `clearState` (borraría los datos de Expo Go) y una captura al final de cada flujo. No es `npm run test:device`.
- **No se corrieron:** 00 (registro) y 09 (eliminaría la cuenta), a pedido de la persona; 03 y 08, que necesitan cuentas de demostración.
- **Capturas:** `capturas-2026-12-04/`. La de 06 no se guarda porque sale en negro. No se archivan los registros del teléfono.
- **Intentos anteriores del mismo día:** uno falló por la ruta de las capturas y por un corte del cable USB; el informe archivado es la corrida completa posterior.
