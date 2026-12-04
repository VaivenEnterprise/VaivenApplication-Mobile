# Rendimiento en dispositivo — spec 021, T039 (2026-12-04)

**Comando:** `npm run test:perf` (`scripts/perf-device.mjs`) · **Datos:** `rendimiento.json`.
**Equipo:** Samsung SM-A576B, Android 17, APK `mx.vaiven.app` 1.1.4 (`versionCode` 11), con sesión iniciada.

| Métrica | Resultado | Presupuesto | Cumple |
|---|---:|---:|---|
| Arranque en frío, mediana de 5 (428, 418, 439, 367, 376 ms) | 418 ms | ≤ 5 000 ms | Sí |
| Memoria (PSS) tras desplazar la pantalla | 168 MB | ≤ 400 MB | Sí |
| Cuadros lentos, 926 cuadros | 2,92 % | ≤ 25 % | Sí |

**Qué mide y qué no:** el arranque es el `TotalTime` de `am start -W` (hasta la primera pantalla dibujada), no hasta que llegan los datos de la API. El límite de 5 s es el de «arranque en frío excesivo» de Android vitals; los de memoria y cuadros son del proyecto. Es un solo teléfono de gama media-alta. No hay pruebas de carga del servidor.
