import {
  createCustomerAccount,
  validateRegistration,
  type RegistrationData,
  type RegistrationErrors,
} from '@/domain/registration';
import type { RegistrationEvent, RegistrationEventLogger } from './ports/RegistrationEventLogger';
import type { RegistrationGateway, RegistrationOutcome } from './ports/RegistrationGateway';

export type RegisterResult =
  | { kind: 'success' }
  | { kind: 'invalid'; errors: RegistrationErrors }
  | { kind: 'rejected' }
  | { kind: 'unavailable' };

export type RegisterUser = (data: RegistrationData) => Promise<RegisterResult>;

export type RegisterUserDeps = {
  gateway: RegistrationGateway;
  logger: RegistrationEventLogger;
  now: () => Date;
};

const EVENT_FOR_OUTCOME = {
  created: 'account-created',
  'email-taken': 'account-exists',
  unavailable: 'service-unavailable',
} as const;

/** La causa "correo ya registrado" no sale de esta capa: la UI solo ve `rejected` (5.4, 5.5). */
function toResult(outcome: RegistrationOutcome): RegisterResult {
  switch (outcome.kind) {
    case 'created':
      return { kind: 'success' };
    case 'email-taken':
      return { kind: 'rejected' };
    case 'unavailable':
      return { kind: 'unavailable' };
  }
}

/** Caso de uso: valida en el límite, delega en el puerto de registro y registra un evento. */
export function createRegisterUser({ gateway, logger, now }: RegisterUserDeps): RegisterUser {
  // El evento solo recibe el tipo: no hay forma de incluir datos del usuario (FR-025).
  const record = (type: RegistrationEvent['type']) => logger.log({ type, at: now().toISOString() });

  return async (data) => {
    const errors = validateRegistration(data);
    if (Object.keys(errors).length > 0) {
      record('validation-failed');
      return { kind: 'invalid', errors };
    }

    let outcome: RegistrationOutcome;
    try {
      outcome = await gateway.register(createCustomerAccount(data));
    } catch {
      outcome = { kind: 'unavailable' };
    }
    record(EVENT_FOR_OUTCOME[outcome.kind]);
    return toResult(outcome);
  };
}
