// Textos de confirmación de correo y recuperación de contraseña (spec 022).

export const accountEmailEs = {
  row: {
    title: 'Correo',
    verified: 'Confirmado',
    unverified: 'Sin confirmar',
  },
  verify: {
    title: 'Confirma tu correo',
    /** Va seguido del correo de la cuenta. */
    descriptionLead: 'Te enviaremos un código de 8 dígitos a',
    send: 'Enviar código',
    sent: 'Revisa tu correo y escribe el código.',
    code: 'Código',
    codePlaceholder: '12345678',
    submit: 'Confirmar correo',
    done: 'Correo confirmado',
    /** Aviso del paso del registro (Crear cuenta → Confirmar correo → Iniciar sesión). */
    /** Aviso del login al volver de confirmar; una línea, `Banner` no parte el texto. */
    signInNow: 'Correo confirmado. Inicia sesión.',
  },
  /** Spec 023: verificación obligatoria con el enlace del correo. */
  link: {
    title: 'Revisa tu correo',
    /** Va seguido del correo de la cuenta. */
    descriptionLead: 'Para entrar, verifica tu correo. Te enviamos un enlace a',
    steps: 'Ábrelo, toca «Verificar mi correo» y vuelve para iniciar sesión. Vence en 15 minutos.',
    toLogin: 'Ir a iniciar sesión',
    resend: 'Reenviar correo',
    /** Va seguido de los segundos que faltan. */
    resendInLead: 'Reenviar correo en',
    resent: 'Si tu cuenta sigue sin verificar, te enviamos otro enlace.',
    /**
     * Aviso del login al volver desde el enlace. Condicional a propósito: la página de «enlace
     * vencido» del servidor abre la misma dirección. Una línea: `Banner` no parte el texto.
     */
    returned: 'Si ya verificaste, inicia sesión.',
  },
  reset: {
    title: 'Recupera tu contraseña',
    description: 'Escribe el correo de tu cuenta y te enviaremos un código.',
    email: 'Correo electrónico',
    emailPlaceholder: 'tu@correo.com',
    send: 'Enviar código',
    sent: 'Si hay una cuenta con ese correo, te enviamos un código. Revisa tu bandeja.',
    code: 'Código',
    codePlaceholder: '12345678',
    newPassword: 'Contraseña nueva',
    newPasswordPlaceholder: 'Mínimo 8 caracteres',
    confirm: 'Confirmar contraseña',
    confirmPlaceholder: 'Repite tu contraseña nueva',
    submit: 'Cambiar contraseña',
    changeEmail: 'Usar otro correo',
    done: 'Listo. Inicia sesión con tu contraseña nueva.',
    loginLink: '¿Olvidaste tu contraseña?',
  },
  resend: 'Reenviar código',
  /** Va seguido de los segundos que faltan, p. ej. «Reenviar código en 42 s». */
  resendInLead: 'Reenviar código en',
  seconds: 's',
  validation: {
    codeRequired: 'Escribe el código.',
    codeInvalid: 'El código tiene 8 dígitos.',
  },
  errors: {
    invalidCode: 'El código no es válido o ya venció. Pide uno nuevo.',
    unavailable: 'Esta función no está disponible por ahora. Inténtalo más tarde.',
  },
} as const;
