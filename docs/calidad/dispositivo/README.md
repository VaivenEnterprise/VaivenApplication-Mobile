# Evidencia en dispositivo — 2026-12-04

- **Teléfono:** Samsung SM-A576B, Expo Go por USB, API `https://vaiven-api.westus2.cloudapp.azure.com:8443`.
- **Informe:** `informe-2026-12-04.xml` (JUnit de Maestro 2.13.0): **6/6 en verde** (01 login, 02 explorar, 04 sesión persiste, 05 publicar y eliminar, 06 historial de recomendaciones, 07 cerrar sesión).
- **Cómo se corrió:** un script local que ejecuta esos seis flujos juntos con una cuenta de prueba existente, sobre una copia temporal de `.maestro/`: `01` sin `clearState` (borraría los datos de Expo Go) y una captura al final de cada flujo. No es `npm run test:device`.
- **No se corrieron:** 00 (registro) y 09 (eliminaría la cuenta), a pedido de la persona; 03 y 08, que necesitan cuentas de demostración.
- **Capturas:** `capturas-2026-12-04/`. La de 06 no se guarda porque sale en negro. No se archivan los registros del teléfono.
- **Intentos anteriores del mismo día:** uno falló por la ruta de las capturas y por un corte del cable USB; el informe archivado es la corrida completa posterior.
