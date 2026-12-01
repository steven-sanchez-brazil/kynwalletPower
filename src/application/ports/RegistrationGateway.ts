import type { Account } from '@/domain/account';

export type RegistrationOutcome =
  { kind: 'created' } | { kind: 'email-taken' } | { kind: 'unavailable' };

/** Puerto de registro (contracts/registration-gateway.md). */
export interface RegistrationGateway {
  register(account: Account): Promise<RegistrationOutcome>;
}
