/** Textos visibles para el usuario. Fuente única (Constitución, Principio IV). */
export const MESSAGES = {
  EMAIL_REQUIRED: 'Ingresa tu correo electrónico',
  EMAIL_INVALID: 'Ingresa un correo electrónico válido',
  PASSWORD_REQUIRED: 'Ingresa tu contraseña',
  PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 8 caracteres',
  PASSWORD_TOO_LONG: 'La contraseña no puede superar 128 caracteres',
  INVALID_CREDENTIALS: 'Correo o contraseña incorrectos',
  UNAVAILABLE: 'Servicio de acceso no disponible. Intenta más tarde.',
  FEATURE_UNAVAILABLE: 'Función no disponible en esta demostración',
  FULL_NAME_REQUIRED: 'Ingresa tu nombre completo',
  TERMS_REQUIRED: 'Acepta los términos y condiciones',
  CONFIRMATION_REQUIRED: 'Confirma tu contraseña',
  CONFIRMATION_MISMATCH: 'Las contraseñas no coinciden',
  REGISTRATION_SUCCESS:
    '¡Registro de demostración completado correctamente! No se creó una cuenta real.',
  REGISTRATION_UNAVAILABLE: 'No fue posible completar el registro. Intenta nuevamente.',
  COMING_SOON: 'Próximamente',
} as const;
