import type { DemoAccount } from '@/domain/auth';

export type RegistrationGatewayResult =
  { kind: 'created' } | { kind: 'email-already-registered' } | { kind: 'unavailable' };

export interface RegistrationGateway {
  register(account: DemoAccount): Promise<RegistrationGatewayResult>;
}
