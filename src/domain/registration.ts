import type { DemoAccount } from './auth';
import {
  EMAIL_MAX_LENGTH,
  isValidEmail,
  isValidPasswordLength,
  normalizeEmail,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from './validation';
import { MESSAGES } from './messages';

export type RegistrationInput = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

export type RegistrationErrors = Partial<Record<keyof RegistrationInput, string>>;

const FULL_NAME_MAX_LENGTH = 80;

export function validateRegistration(input: RegistrationInput): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const fullName = input.fullName.trim();
  const nameParts = fullName.split(/\s+/u).filter(Boolean);

  if (!fullName) errors.fullName = MESSAGES.FULL_NAME_REQUIRED;
  else if (fullName.length > FULL_NAME_MAX_LENGTH || nameParts.length < 2) {
    errors.fullName = MESSAGES.FULL_NAME_INVALID;
  }

  const email = normalizeEmail(input.email);
  if (!email) errors.email = MESSAGES.EMAIL_REQUIRED;
  else if (email.length > EMAIL_MAX_LENGTH || !isValidEmail(email)) {
    errors.email = MESSAGES.EMAIL_INVALID;
  }

  if (!input.password) errors.password = MESSAGES.PASSWORD_REQUIRED;
  else if (input.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = MESSAGES.PASSWORD_TOO_SHORT;
  } else if (
    input.password.length > PASSWORD_MAX_LENGTH ||
    !isValidPasswordLength(input.password)
  ) {
    errors.password = MESSAGES.PASSWORD_TOO_LONG;
  }

  if (!input.confirmPassword) errors.confirmPassword = MESSAGES.CONFIRM_PASSWORD_REQUIRED;
  else if (input.confirmPassword !== input.password) {
    errors.confirmPassword = MESSAGES.PASSWORDS_DO_NOT_MATCH;
  }

  if (!input.acceptedTerms) errors.acceptedTerms = MESSAGES.TERMS_REQUIRED;

  return errors;
}

export function toDemoAccount(input: RegistrationInput): DemoAccount {
  return {
    email: normalizeEmail(input.email),
    password: input.password,
    displayName: input.fullName.trim(),
  };
}
