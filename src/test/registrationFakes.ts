import type {
  RegistrationEventLogger,
  RegistrationEvent,
} from '@/application/ports/RegistrationEventLogger';
import type {
  RegistrationGateway,
  RegistrationOutcome,
} from '@/application/ports/RegistrationGateway';
import type { Account } from '@/domain/account';

/** Gateway falso: devuelve un resultado programable, o lanza si se le indica, y espía las llamadas. */
export class FakeRegistrationGateway implements RegistrationGateway {
  readonly calls: Account[] = [];

  constructor(private outcome: RegistrationOutcome | Error = { kind: 'created' }) {}

  register(account: Account): Promise<RegistrationOutcome> {
    this.calls.push(account);
    if (this.outcome instanceof Error) return Promise.reject(this.outcome);
    return Promise.resolve(this.outcome);
  }
}

export class FakeEventLogger implements RegistrationEventLogger {
  readonly events: RegistrationEvent[] = [];

  log(event: RegistrationEvent): void {
    this.events.push(event);
  }
}

export const FIXED_NOW = new Date('2026-12-01T12:00:00.000Z');
export const fixedClock = () => FIXED_NOW;
