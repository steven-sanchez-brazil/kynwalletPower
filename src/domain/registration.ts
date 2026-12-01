import { MESSAGES } from './messages';

export type RegistrationAttempt = {
  fullName: string;
  email: string;
  password: string;
  confirmation: string;
  termsAccepted: boolean;
};

export type RegistrationErrors = Partial<
  Record<'fullName' | 'email' | 'password' | 'confirmation' | 'termsAccepted', string>
>;

export const EMAIL_MAX_LENGTH = 254;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateRegistrationAttempt(attempt: RegistrationAttempt): RegistrationErrors {
  const errors: RegistrationErrors = {};

  if (attempt.fullName.trim() === '') {
    errors.fullName = MESSAGES.FULL_NAME_REQUIRED;
  }

  const email = normalizeEmail(attempt.email);
  if (email === '') {
    errors.email = MESSAGES.EMAIL_REQUIRED;
  } else if (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
    errors.email = MESSAGES.EMAIL_INVALID;
  }

  if (attempt.password === '') {
    errors.password = MESSAGES.PASSWORD_REQUIRED;
  } else if (attempt.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = MESSAGES.PASSWORD_TOO_SHORT;
  } else if (attempt.password.length > PASSWORD_MAX_LENGTH) {
    errors.password = MESSAGES.PASSWORD_TOO_LONG;
  }

  if (attempt.confirmation === '') {
    errors.confirmation = MESSAGES.CONFIRMATION_REQUIRED;
  } else if (attempt.confirmation !== attempt.password) {
    errors.confirmation = MESSAGES.CONFIRMATION_MISMATCH;
  }

  if (!attempt.termsAccepted) {
    errors.termsAccepted = MESSAGES.TERMS_REQUIRED;
  }

  return errors;
}
