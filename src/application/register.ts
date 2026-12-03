import type { RegistrationGateway, RegistrationGatewayResult } from './ports/RegistrationGateway';
import {
  toDemoAccount,
  validateRegistration,
  type RegistrationErrors,
  type RegistrationInput,
} from '@/domain/registration';

export type RegisterResult =
  RegistrationGatewayResult | { kind: 'invalid'; errors: RegistrationErrors };

export type Register = (input: RegistrationInput) => Promise<RegisterResult>;

export function createRegister(gateway: RegistrationGateway): Register {
  return async (input) => {
    const errors = validateRegistration(input);
    if (Object.keys(errors).length > 0) return { kind: 'invalid', errors };

    return gateway.register(toDemoAccount(input));
  };
}
