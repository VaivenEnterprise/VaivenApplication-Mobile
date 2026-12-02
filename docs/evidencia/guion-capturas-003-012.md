# Guion de capturas — specs 003 a 012 (spec 021, T027)

- **Para qué:** reunir la evidencia mínima en teléfono de los flujos clave de cada spec (RF-26) y actualizar `docs/calidad/evidencia-cierres.md`.
- **Cuándo:** en la misma sesión con el teléfono de 021-T026, con la app instalada (APK `preview` o AAB) contra `https://vaiven-api.westus2.cloudapp.azure.com:8443` y los datos de demostración de backend 016-T012 cargados.
- **Estado:** preparado el 2026-11-30, **sin ejecutar**. Este archivo no cierra T027: la cierra la existencia de las capturas.

## Reglas (RNF-04, Art. VIII)

1. Solo cuentas de demostración o creadas en la corrida (`docs/calidad/entornos.md`, regla 2). Ningún nombre, correo, teléfono ni foto real de una persona.
2. Antes de guardar, revisar la barra de estado (notificaciones de otras apps) y recortarla si muestra algo personal.
3. Nombre del archivo: `docs/evidencia/<spec>/<NN>-ca<NN>-<que-se-ve>.png`, igual que `docs/evidencia/014/01-ca01-sugerencia-con-ia.png`.
4. Lo que no se puede capturar se anota en la tabla de cierres con su motivo; no se inventa una captura.
5. Las pantallas con `useSensitiveScreen()` (login, registro, bloqueo, perfil, editar perfil, evidencia y QR; 021-T015) **bloquean las capturas del sistema**. Para esas, la evidencia es la salida de Maestro (`takeScreenshot` tampoco funciona) o una foto del teléfono tomada con otro dispositivo sin datos personales. Anotar cuál se usó.

## Cuentas y teléfonos

| Rol | Uso | Necesita |
|---|---|---|
| **A** (dueña) | Publica, acepta, genera el QR | Cuenta reservada dueña de `E2E_ITEM_TITLE` |
| **B** (solicitante) | Pide, chatea, escanea | Segunda cuenta reservada (`E2E_CHAT_*`) |
| Segundo teléfono | 009 (QR), 008 (escribiendo), 012 CA-01 | Opcional: sin él, 009 CA-01/CA-04 usan el ingreso manual del código (CA-07) |

## Capturas por spec

Leyenda: **M** = la puede tomar Maestro (flujo existente o `takeScreenshot` añadido) · **P** = la toma la persona · **—** = no se captura (motivo al lado).

### 003 · Cuenta y navegación
| # | CA | Qué se ve | Cómo |
|---|---|---|---|
| 01 | CA-07 | Inicio de sesión: correo, contraseña con ojo, «Iniciar sesión», «Crea una» | M (`01-login`); pantalla sensible, ver regla 5 |
| 02 | CA-08 | Registro con contraseñas distintas: error bajo «Confirmar contraseña» | M (`00-registro`); regla 5 |
| 03 | CA-01, CA-09 | Inicio tras registrarse: «Hola, {nombre}», proyectos populares, objetos recientes | M |
| 04 | CA-02 | Inicio después de cerrar y abrir la app (sin pedir datos) | M (`04-sesion-persiste`) |
| 05 | CA-06, CA-10 | Barra con las cinco pestañas, sin «Mensajes» | M |
| 06 | CA-11 | Perfil con «Editar perfil», «Cerrar sesión» y la hoja de «Eliminar cuenta» | P; regla 5 |
| — | CA-03, CA-04, CA-05, CA-12 | Renovación única, renovación fallida, validación local, recarga | No visibles en una captura: cubiertos por pruebas automatizadas |

### 004 · Imágenes
| # | CA | Qué se ve | Cómo |
|---|---|---|---|
| 01 | CA-05 | Selector con 5 fotos que bloquea la sexta | P |
| 02 | CA-03 | Permiso de fotos negado: mensaje y botón a Ajustes | P (negar el permiso en Ajustes antes) |
| 03 | CA-04 | Tarjeta de un objeto con su miniatura | M |
| — | CA-01, CA-02 | Tamaño de 1600 px y reintento sin pedir la foto | No visibles: cubiertos por pruebas automatizadas |

### 005 · Objetos
| # | CA | Qué se ve | Cómo |
|---|---|---|---|
| 01 | CA-01 | Objeto recién publicado con 2 fotos, activo en Mis objetos | M (`05-publicar`) |
| 02 | CA-02 | Formulario en «préstamo» con precio $0 no editable | P |
| 03 | CA-03 | Precio sugerido aplicado | P |
| 04 | CA-04 | Título prohibido con el motivo en español | P (texto de la lista de bloqueo del backend) |
| 05 | CA-05 | Detalle propio con el valor declarado (y el mismo objeto visto por B, sin él) | P (dos capturas) |
| 06 | CA-06 | Objeto pausado y luego reanudado | P |

### 006 · Búsqueda
| # | CA | Qué se ve | Cómo |
|---|---|---|---|
| 01 | CA-01, CA-08 | Explorar sin filtros: «Proyectos populares», «Cerca de ti» y recientes | M (`02-explorar`) |
| 02 | CA-02 | Resultados de «taladro» | M |
| 03 | CA-03 | Filtro por fechas aplicado | P |
| 04 | CA-04 | Sin permiso de ubicación: no aparece el filtro de distancia | P |
| 05 | CA-06 | Búsqueda sin resultados con «Limpiar filtros» | P |
| 06 | CA-07 | «necesito colgar un cuadro» → tarjeta del proyecto | P |
| — | CA-05 | Conservar texto y posición al volver | Se ve solo como secuencia: opcional, dos capturas |

### 007 · Solicitudes y reservas
| # | CA | Qué se ve | Cómo |
|---|---|---|---|
| 01 | CA-01 | Cotización de 3 días con total y desglose | M (`03-solicitud`) |
| 02 | CA-04 | La solicitud en Actividad como solicitante y pendiente | M |
| 03 | CA-05, CA-06 | A ve Aceptar/Rechazar; tras aceptar, «aceptada» | P (cuenta A) |
| 04 | CA-07 | Cancelación que exige motivo | P |
| 05 | CA-08, CA-10 | Proyecto «Colgar un cuadro» con mapa y pines | P (ubicación activa) |
| 06 | CA-12 | Mismo proyecto sin ubicación: invitación a activarla | P |
| 07 | CA-11, CA-13 | «Terminé mi proyecto» deshabilitado; herramienta «Solicitada» | P |
| — | CA-02, CA-03, CA-09 | Límite de 8 días, cambio de precio, «Nadie cerca» | Opcionales; dependen de datos difíciles de forzar en staging |

### 008 · Chat
| # | CA | Qué se ve | Cómo |
|---|---|---|---|
| 01 | — | Conversación con mensajes enviados y recibidos | M (`08-chat`) |
| 02 | CA-05 | Contador de no leídos antes y después de abrir | P |
| 03 | CA-06 | Texto prohibido con el motivo y el texto conservado | P |
| 04 | CA-01 | Mensaje «no enviado» en modo avión y reintento sin duplicar | P |
| 05 | CA-04 | Reserva concluida: sin campo de texto | P (después de 009) |
| — | CA-02, CA-03 | «Escribiendo» en ≤ 5 s y sin consultas en segundo plano | El segundo no es visible; el primero necesita dos teléfonos (opcional) |

### 009 · Entrega, devolución y pagos
| # | CA | Qué se ve | Cómo |
|---|---|---|---|
| 01 | CA-01 | A registra evidencia y genera el QR | P; regla 5 (evidencia y QR son sensibles) |
| 02 | CA-01, CA-07 | B escanea (o ingresa el código) y la reserva pasa a «en curso» | P |
| 03 | CA-05 | B en la entrega no ve «Generar QR» | P |
| 04 | CA-04 | Devolución: la reserva pasa a «concluida» | P |
| 05 | CA-06 | Pago por etapa: B reporta y A confirma | P |
| — | CA-02, CA-03 | QR de otra reserva o vencido | Opcionales |

### 010 · Calificaciones e incidencias
| # | CA | Qué se ve | Cómo |
|---|---|---|---|
| 01 | CA-07 | Hoja abierta con 4 estrellas y chips | P (reserva concluida de 009) |
| 02 | CA-01 | Puntuación enviada en la tarjeta | P |
| 03 | CA-02 | Segundo intento: el 409 explicado | P |
| 04 | CA-03 | Perfil público con promedio y cantidad | P |
| 05 | CA-04 | Incidencia enviada, abierta en Mis incidencias | P |
| — | CA-05, CA-06, CA-08 | Incidencia cerrada (la cierra un administrador), reserva rechazada, texto de chips | CA-05 depende del back-office; los otros, opcionales |

### 011 · Notificaciones y moderación
| # | CA | Qué se ve | Cómo |
|---|---|---|---|
| 01 | CA-01 | Aviso `booking_accepted` en la lista y la reserva abierta al tocarlo | P (lo genera el paso 03 de 007) |
| 02 | CA-03 | Permiso de avisos negado: el interruptor lo indica | P |
| 03 | CA-04, CA-05 | Rechazo de moderación con «Reportar» y luego «Ya lo reportaste» | P |
| — | CA-02 | Push con la app cerrada que abre el chat | **Bloqueada por 021-T019/T036** (sin FCM no hay token en Android) |
| — | CA-06 | Token eliminado del servidor al cerrar sesión | No visible: cubierto por pruebas automatizadas |

### 012 · Integración y entrega
| # | CA | Qué se ve | Cómo |
|---|---|---|---|
| 01 | CA-02 | Banner sin conexión en modo avión y recuperación | P |
| 02 | CA-03 | Un estado vacío con acción (p. ej. Mis objetos sin objetos con la cuenta recién creada) | M |
| — | CA-01 | Recorrido completo de `docs/validacion.md` con dos teléfonos | Lo cubren 003 a 011 juntas; anotar en la tabla de cierres |
| — | CA-04, CA-05 | Lector de pantalla y repositorio sin secretos | Cubiertos por pruebas automatizadas y Gitleaks en CI |

## Orden sugerido en la sesión

1. Correr `npm run test:device` (T026): deja hechas las capturas **M** si los flujos llevan `takeScreenshot`.
2. Con A: 005 → 004 → 007 (aceptar) → 009 (generar QR).
3. Con B: 006 → 007 → 008 → 009 (escanear) → 010 → 011.
4. 012 al final (modo avión y cuenta recién creada).
5. Copiar las capturas a `docs/evidencia/<spec>/`, revisar la regla 2 y actualizar las filas de `docs/calidad/evidencia-cierres.md`.

Tiempo estimado: 60 a 90 minutos con las dos cuentas listas.
