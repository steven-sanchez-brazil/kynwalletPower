import type {
  RegistrationGateway,
  RegistrationOutcome,
} from '@/application/ports/RegistrationGateway';
import type { Account } from '@/domain/account';
import type { InMemoryAccountStore } from './InMemoryAccountStore';
import { wait } from './wait';

const DEFAULT_DELAY_MS = 1000;

/** Registro simulado en memoria (contracts/registration-gateway.md, research.md R4). */
export class InMemoryRegistrationGateway implements RegistrationGateway {
  private readonly delayMs: number;

  constructor(
    private readonly store: InMemoryAccountStore,
    options: { delayMs?: number } = {},
  ) {
    this.delayMs = options.delayMs ?? DEFAULT_DELAY_MS;
  }

  async register(account: Account): Promise<RegistrationOutcome> {
    await wait(this.delayMs);
    try {
      if (!this.store.isAvailable()) return { kind: 'unavailable' };
      return this.store.add(account) ? { kind: 'created' } : { kind: 'email-taken' };
    } catch {
      return { kind: 'unavailable' };
    }
  }
}
