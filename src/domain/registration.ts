import { MESSAGES } from './messages';
import { validateEmail, validatePassword } from './validation';

export type RegistrationInput = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationInput, string>>;

export type RegistrationResult =
  { kind: 'success'; displayName: string } | { kind: 'email-taken' } | { kind: 'unavailable' };

export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 80;
/** Lista de permitidos (Constitución 5.1): letras, espacios, apóstrofes, guiones y puntos. */
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}'’ .-]*$/u;

/** Normaliza un nombre: sin espacios periféricos y con los espacios internos colapsados. */
export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

function validateFullName(fullName: string): string | undefined {
  const name = normalizeName(fullName);
  if (name === '') return MESSAGES.NAME_REQUIRED;
  if (name.length < NAME_MIN_LENGTH) return MESSAGES.NAME_TOO_SHORT;
  if (name.length > NAME_MAX_LENGTH) return MESSAGES.NAME_TOO_LONG;
  if (!NAME_PATTERN.test(name)) return MESSAGES.NAME_INVALID;
  return undefined;
}

function validateConfirmPassword(password: string, confirmPassword: string): string | undefined {
  // La comparación es exacta: no se recortan espacios ni se ignoran mayúsculas (FR-006).
  if (confirmPassword === '') return MESSAGES.CONFIRM_REQUIRED;
  if (confirmPassword !== password) return MESSAGES.CONFIRM_MISMATCH;
  return undefined;
}

/**
 * Reglas de FR-003 a FR-007. Devuelve {} si el registro es válido. Las claves del resultado
 * siguen el orden del formulario, que es también el del foco (FR-009).
 */
export function validateRegistration(input: RegistrationInput): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const fullName = validateFullName(input.fullName);
  const email = validateEmail(input.email);
  const password = validatePassword(input.password);
  const confirmPassword = validateConfirmPassword(input.password, input.confirmPassword);
  if (fullName) errors.fullName = fullName;
  if (email) errors.email = email;
  if (password) errors.password = password;
  if (confirmPassword) errors.confirmPassword = confirmPassword;
  if (!input.acceptedTerms) errors.acceptedTerms = MESSAGES.TERMS_REQUIRED;
  return errors;
}
