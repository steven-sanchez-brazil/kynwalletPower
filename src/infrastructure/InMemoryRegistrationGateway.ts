import type {
  RegistrationGateway,
  RegistrationGatewayResult,
} from '@/application/ports/RegistrationGateway';
import type { DemoAccount } from '@/domain/auth';
import { InMemoryDemoAccountStore } from './InMemoryDemoAccountStore';

export class InMemoryRegistrationGateway implements RegistrationGateway {
  constructor(private readonly accountStore: InMemoryDemoAccountStore) {}

  async register(account: DemoAccount): Promise<RegistrationGatewayResult> {
    return { kind: this.accountStore.addAccount(account) };
  }
}
