import type { DemoAccount } from '@/domain/auth';

/** Cuenta ficticia exclusiva de pruebas; no corresponde a ningún sistema real (research.md R4). */
export const TEST_ACCOUNT: DemoAccount = {
  email: 'steven.luna@example.test',
  password: 'fixture-pass-01',
  displayName: 'Steven Luna',
};

/** Datos ficticios de registro, exclusivos de pruebas (distintos de `TEST_ACCOUNT`). */
export const TEST_REGISTRATION = {
  fullName: 'Ana Ruiz',
  email: 'ana.ruiz@example.test',
  password: 'registro-pass-01',
};
