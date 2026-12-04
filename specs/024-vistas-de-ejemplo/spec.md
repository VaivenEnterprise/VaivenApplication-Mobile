# Spec 024 — Vistas de ejemplo sin sesión (móvil)

- **Estado:** Completada. Se pidió el 2026-12-03 (D-265) y esta spec se escribió **después** de implementarla; la persona la aprobó y la dio por completada el 2026-12-04.
- **Contrato:** no usa la API.
- **Modifica:** el arranque sin sesión (móvil 003) y el login.

## 1. Objetivo

Quien abre la app sin cuenta ve cómo es antes de registrarse.

## 2. Requisitos

| ID | Requisito |
|---|---|
| RF-01 | Al abrir la app sin sesión guardada se muestran las vistas de ejemplo, con las secciones Inicio, Explorar y Mis objetos. |
| RF-02 | Los datos son fijos, se anuncian como ejemplo y no hay llamadas a la API. |
| RF-03 | Usar cualquier elemento lleva al inicio de sesión con un aviso; desde las vistas se puede iniciar sesión o crear la cuenta. |
| RF-04 | Si la sesión se cerró o venció, o hay un aviso que dar, la app va directo al inicio de sesión. |

## 3. Criterios de aceptación

| # | Criterio |
|---|---|
| CA-01 | Arranque en frío sin sesión abre las vistas de ejemplo y se puede cambiar entre las tres secciones. |
| CA-02 | «Publicar objeto» lleva al login con el aviso y atrás regresa. |
| CA-03 | «Crear cuenta» abre el registro. |
| CA-04 | Al cerrar sesión se va al login; al reabrir sin sesión salen las vistas de ejemplo. |
