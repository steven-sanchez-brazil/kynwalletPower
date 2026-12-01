import {
  validateRegistrationAttempt,
  type RegistrationAttempt,
  type RegistrationErrors,
} from '@/domain/registration';

export type RegistrationResult =
  { status: 'valid' } | { status: 'invalid'; errors: RegistrationErrors };

export function completeRegistration(attempt: RegistrationAttempt): RegistrationResult {
  const errors = validateRegistrationAttempt(attempt);
  if (Object.keys(errors).length > 0) return { status: 'invalid', errors };
  return { status: 'valid' };
}
