import { normalizeName, type RegistrationResult } from '@/domain/registration';
import { normalizeEmail } from '@/domain/validation';
import type { RegistrationGateway } from './ports/RegistrationGateway';

export type RegistrationRequest = {
  fullName: string;
  email: string;
  password: string;
};

export type Register = (request: RegistrationRequest) => Promise<RegistrationResult>;

/** Caso de uso: crea una cuenta delegando en el puerto de registro. */
export function createRegister(gateway: RegistrationGateway): Register {
  return async ({ fullName, email, password }) => {
    try {
      return await gateway.register({
        email: normalizeEmail(email),
        password,
        displayName: normalizeName(fullName),
      });
    } catch {
      return { kind: 'unavailable' };
    }
  };
}
