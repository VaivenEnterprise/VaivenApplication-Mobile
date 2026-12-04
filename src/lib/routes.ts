import type { Href } from 'expo-router';

// Rutas de la app en un solo lugar. El doble `as` evita depender de los tipos
// generados por Expo Router (`.expo/types`), que no existen en un checkout limpio ni en CI.
const href = (path: string): Href => path as string as Href;

export const routes = {
  root: href('/'),
  login: href('/login'),
  /** Vistas de ejemplo sin sesión; `loginFromDemo` explica en el login por qué se llegó ahí. */
  demo: href('/demo'),
  loginFromDemo: href('/login?from=demo'),
  register: href('/register'),
  /** Paso del registro, sin sesión abierta (distinta de `verifyEmail`, la del Perfil). */
  signUpVerifyEmail: href('/confirmar-correo'),
  passwordReset: href('/recuperar'),
  home: href('/inicio'),
  explore: href('/explorar'),
  myItems: href('/mis-objetos'),
  newItem: href('/mis-objetos/nuevo'),
  // Fuera de las pestañas, junto al detalle desde el que se abre (spec 021-T037): dentro de
  // «Mis objetos», «Volver» y «Guardar» llevaban a otra pestaña y la edición se quedaba abierta.
  editItem: (id: string): Href => href(`/objeto/${encodeURIComponent(id)}/editar`),
  activity: href('/actividad'),
  messages: href('/mensajes'),
  notifications: href('/notificaciones'),
  profile: href('/perfil'),
  editProfile: href('/perfil/editar'),
  verifyEmail: href('/perfil/confirmar-correo'),
  item: (id: string): Href => href(`/objeto/${encodeURIComponent(id)}`),
  request: (itemId: string): Href => href(`/solicitar/${encodeURIComponent(itemId)}`),
  booking: (id: string): Href => href(`/reserva/${encodeURIComponent(id)}`),
  user: (id: string): Href => href(`/usuario/${encodeURIComponent(id)}`),
  project: (id: string): Href => href(`/proyecto/${encodeURIComponent(id)}`),
  assistant: href('/asistente'),
  chat: (id: string): Href => href(`/chat/${encodeURIComponent(id)}`),
  incident: (id: string): Href => href(`/incidencia/${encodeURIComponent(id)}`),
  incidents: href('/incidencias'),
  reportIncident: (bookingId: string): Href =>
    href(`/incidencia/nueva/${encodeURIComponent(bookingId)}`),
  handoverEvidence: (bookingId: string, stage: string): Href =>
    href(`/entrega/${encodeURIComponent(bookingId)}/evidencia?stage=${encodeURIComponent(stage)}`),
  handoverQr: (bookingId: string, stage: string): Href =>
    href(`/entrega/${encodeURIComponent(bookingId)}/qr?stage=${encodeURIComponent(stage)}`),
  handoverScan: (bookingId: string, stage: string): Href =>
    href(`/entrega/${encodeURIComponent(bookingId)}/escanear?stage=${encodeURIComponent(stage)}`),
} as const;
