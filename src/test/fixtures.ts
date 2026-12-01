import type { DemoAccount } from '@/domain/auth';
import type { RegistrationData } from '@/domain/registration';

/** Cuenta ficticia exclusiva de pruebas; no corresponde a ningún sistema real (research.md R4). */
export const TEST_ACCOUNT: DemoAccount = {
  email: 'steven.luna@example.test',
  password: 'fixture-pass-01',
  displayName: 'Steven Luna',
};

/** Datos de registro válidos y ficticios. */
export const VALID_REGISTRATION: RegistrationData = {
  fullName: 'Diego Martínez',
  email: 'diego.martinez@example.test',
  password: 'fixture-pass-02',
  confirmPassword: 'fixture-pass-02',
  acceptedTerms: true,
};

export function makeRegistration(overrides: Partial<RegistrationData> = {}): RegistrationData {
  return { ...VALID_REGISTRATION, ...overrides };
}
