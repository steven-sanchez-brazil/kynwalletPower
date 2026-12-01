import type { Account } from './account';
import { MESSAGES } from './messages';
import { normalizeEmail, validateEmail, validatePassword } from './validation';

export type RegistrationData = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

export type RegistrationField = keyof RegistrationData;
export type RegistrationErrors = Partial<Record<RegistrationField, string>>;

export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 100;
// Lista de permitidos: letras Unicode, marcas combinantes (tildes), espacio, apóstrofe, guion y punto.
const NAME_PATTERN = /^[\p{L}\p{M}' .-]+$/u;

function validateFullName(fullName: string): string | undefined {
  const name = fullName.trim();
  if (name === '') return MESSAGES.NAME_REQUIRED;
  if (name.length < NAME_MIN_LENGTH || name.length > NAME_MAX_LENGTH) return MESSAGES.NAME_INVALID;
  if (!NAME_PATTERN.test(name)) return MESSAGES.NAME_INVALID;
  return undefined;
}

// La confirmación se compara sin recortar ni normalizar mayúsculas.
function validateConfirmPassword(password: string, confirmPassword: string): string | undefined {
  if (confirmPassword === '') return MESSAGES.CONFIRM_REQUIRED;
  if (confirmPassword !== password) return MESSAGES.PASSWORDS_MISMATCH;
  return undefined;
}

function validateTerms(acceptedTerms: unknown): string | undefined {
  return acceptedTerms === true ? undefined : MESSAGES.TERMS_REQUIRED;
}

// Defensa en el límite: un valor que no sea string se trata como vacío y nunca lanza (5.1).
const asText = (value: unknown): string => (typeof value === 'string' ? value : '');

/** Orden de los campos en el formulario; la UI lo usa para enfocar el primer campo con error. */
export const REGISTRATION_FIELD_ORDER = [
  'fullName',
  'email',
  'password',
  'confirmPassword',
  'acceptedTerms',
] as const satisfies readonly RegistrationField[];

const VALIDATORS: Record<RegistrationField, (data: RegistrationData) => string | undefined> = {
  fullName: (data) => validateFullName(asText(data.fullName)),
  email: (data) => validateEmail(asText(data.email)),
  password: (data) => validatePassword(asText(data.password)),
  confirmPassword: (data) =>
    validateConfirmPassword(asText(data.password), asText(data.confirmPassword)),
  acceptedTerms: (data) => validateTerms(data.acceptedTerms),
};

/** Devuelve un mensaje por campo inválido, en el orden de REGISTRATION_FIELD_ORDER; `{}` si es válido. */
export function validateRegistration(data: RegistrationData): RegistrationErrors {
  const errors: RegistrationErrors = {};
  for (const field of REGISTRATION_FIELD_ORDER) {
    const error = VALIDATORS[field](data);
    if (error) errors[field] = error;
  }
  return errors;
}

/**
 * Construye la cuenta con lista explícita de propiedades: el rol lo fija el sistema (FR-024) y
 * cualquier propiedad extra de la entrada se descarta. Precondición: datos ya validados.
 */
export function createCustomerAccount(data: RegistrationData): Account {
  return {
    email: normalizeEmail(data.email),
    password: data.password,
    displayName: data.fullName.trim(),
    role: 'Cliente',
  };
}
