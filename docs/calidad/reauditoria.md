# Reauditoría — spec 021, T029

> **Este archivo todavía no es la reauditoría.** Solo contiene el **ensayo** del 2026-11-30. T029 sigue abierta: la reauditoría de verdad repite las dos auditorías con sus prompts después de T026, T027 y T028, y se escribe en la sección 2.

## 1. Ensayo (2026-11-30, Claude, solo lectura)

**Qué es:** aplicar **el mismo método** de cada auditoría original (`Pendientes_claude.md` §0 y `Pendientes_opencode.md` §C) al estado actual, usando lo que registran `specs/021-remediacion-auditoria/tasks.md` y `docs/calidad/pruebas.md` §0. **Qué no es:** una corrida de los prompts. No se volvieron a ejecutar los comandos de las auditorías y no se cambió ningún método. Son estimaciones: la nota real la da T029.

### 1.1 Método de Claude (base 60)

Cada fila vale 1 = Cumple, 0,5 = Parcial y 0 = No cumple. El total pondera Móvil × 0,7 y Dispositivo × 0,3, y resta una penalización por integridad.

**Sección 2 — Móvil (25 preguntas)**

| # | Antes | Ahora | Por qué cambia |
|---|---|---|---|
| 1 % DevSecOps | P | **C** | Hay método reproducible: 75,0 % (T024) |
| 2 OWASP | P | P | M2, M5 y M7 mejoran, pero no hay pinning ni Play Integrity (excepción formal) |
| 3 Vulnerabilidades | C | C | Excepción `GHSA-fc5q` retirada (T021) |
| 4 Fintech | N | **P** | R8, biometría, bloqueo de capturas, inactividad y `allowBackup: false`; pinning, root y Play Integrity solo con excepción formal (T016) |
| 5 CI | C | C | Además, SBOM y `mobsfscan` (T022) |
| 6 CD | N | **P** | `release.yml` preparado y **sin ejecutar** (T023) |
| 7 Endpoints | C | C | 63 consumidas; 4 rutas nuevas del backend 023 como «pendiente» |
| 8 Agentes / 9 Skills | C | C | — |
| 10 `memoria.md` | P | **C** | Sin marcadores de conflicto ni IDs repetidos (T001) |
| 11 Unitarias / 12 Seguridad | C | C | 158 suites y 2 018 casos; seguridad 16/169 |
| 13 Integración | P | P | Sigue contra la API simulada; el contrato en vivo solo hace 3 `GET` (T010) |
| 14 Pantallas sin prueba | P | P | Matriz completa y 5 suites de seguridad nuevas (T009); sin integración contra el backend real |
| 15 Otras pruebas | P | P | Contrato nuevo; los flujos de Maestro siguen **sin ejecutar** |
| 16 MCP | C | C | — |
| 17 Moderación de imágenes | N | N | El backend no la tiene (T017, B-1) |
| 18 Moderación de texto | P | P | La app está lista (T018), pero el backend no filtra esos campos (B-2) |
| 19 a 24 | C/P | **C** | Permisos corregidos (T012, pregunta 20); asistente consumido (T032, pregunta 23) |
| 25 Push | P | P | Diagnosticado: sin FCM no hay token (T019, T036) |

Resultado: 16 C + 8 P + 1 N = **20 / 25 = 80 %** (antes, 70 %).

**Sección 3 — Dispositivo (7 criterios)**

| Criterio | Antes | Ahora |
|---|---|---|
| Existe / ejecutable / guarda sin teléfono | 1 / 1 / 1 | 1 / 1 / 1 |
| Guarda contra producción | 0,5 | **1**: lista explícita y decisión de entornos (T005, T006) |
| Flujos cubiertos | 0,5 | 0,5: se suman publicar, chat y recomendaciones (T025); faltan QR, pagos, calificación e incidencias |
| Flujos faltantes | 0 | **0,5** |
| Ejecución real | 0 | 0 (T026) |

Resultado: **5 / 7 = 71 %** (antes, 57 %).

**Total:** 80 × 0,7 + 71 × 0,3 = **77**. Penalización: **0 a −1**, porque quedan `stash@{0}` sin descartar y las dos tareas de cierre por confirmar (005-T013 y 008-T011). → **≈ 76 a 77 / 100** (antes, 60).

### 1.2 Método de OpenCode (base 72)

| Criterio | Peso | Antes | Ahora | Base |
|---|---:|---:|---:|---|
| Calidad y pruebas automáticas | 25 | 25 | 25 | 2 018/2 018, typecheck y lint limpios |
| Seguridad en código (M1–M10) | 25 | 17 | **20** | M8 pasa a Cumple; M2 y M7 suben dentro de Parcial; M5 y M10 sin cambio |
| Contrato y arquitectura | 15 | 13 | **15** | Matriz completa, asistente consumido, inventario con prueba (T031) |
| CI/CD DevSecOps | 10 | 7 | **8** | SBOM, SAST y excepción retirada; CD sin ejecutar y jobs nuevos sin corrida en GitHub |
| Gobernanza y documentación | 10 | 6 | **9** | Conflictos y 7 discrepancias resueltos; queda `stash@{0}` |
| Verificación en dispositivo | 15 | 3 | **4** | Flujos más estrictos; **0 corridas en teléfono** |
| **Total** | 100 | 72 | **≈ 81** | |

### 1.3 Qué falta para 90 en cada una

| Acción | Claude | OpenCode | Depende de |
|---|---:|---:|---|
| T026: suite en verde en el teléfono con informe | +4 (sección 3) y +1 a +2 (preguntas 13 y 15) | +8 a +9 | Teléfono, `adb` y Maestro autorizados, backend 016-T012 |
| T027: capturas de 003 a 012 | +1 (pregunta 14) | +2 | T026 y la persona |
| Moderación de imágenes en el backend y T017 | +3 | +1 | Backend B-1 (no tiene spec) |
| Moderación de texto en el backend | +1,5 | — | Backend B-2 |
| FCM y push comprobado (T019, T036) | +1,5 | +1 | Quien administre Expo/Firebase |
| CD ejecutado una vez con aprobación (T023) | +1,5 | +1 | Administrador de GitHub y `EXPO_TOKEN` |
| **Con solo T026 y T027** | **≈ 83 a 84** | **≈ 91 a 92** | |
| **Con todo lo anterior** | **≈ 91 a 92** | **≈ 93 a 94** | |

**Conclusión del ensayo:** con T026 y T027, OpenCode llegaría a 90. Claude **no**: además necesita la moderación de imágenes del backend y, al menos, dos de estas tres: push, moderación de texto del backend y CD ejecutado. La tabla de la spec (§1.1, «≈ 90–93 al terminar la fase 6») es optimista para el método de Claude.

### 1.4 Riesgo que el ensayo detecta

- **Cobertura sobre 43 de 372 archivos (11,6 %)** (`docs/calidad/pruebas.md` §0). T007 cumplió su aceptación (incluir `hooks.ts` y `use*.ts`), pero la auditoría de Claude criticó justo que la cobertura no fuera «la de la app» (M-1, H-04). Un evaluador puede volver a marcarlo. Ampliar `collectCoverageFrom` a pantallas y componentes cambiaría la cifra y requiere decisión de la persona (los umbrales no pueden bajar, RNF-02).
- El contrato del backend creció (spec 023: verificación de correo y restablecimiento de contraseña). Esas 4 operaciones están como «pendiente», sin spec móvil que las consuma, y un auditor puede contarlas como «no consumidas».

## 2. Reauditoría (pendiente)

Se llena en T029 con la nota de cada auditoría, su método, los hallazgos que quedan y por qué.
