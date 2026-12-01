import type { RegistrationGateway } from '@/application/ports/RegistrationGateway';
import type { DemoAccount } from '@/domain/auth';
import type { RegistrationResult } from '@/domain/registration';
import { normalizeEmail } from '@/domain/validation';

const DEFAULT_DELAY_MS = 1000;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Registro simulado en memoria (contracts/register-gateway.md, research.md R2).
 * Escribe en la MISMA colección que lee `InMemoryAuthGateway`, de modo que el login reconoce
 * las cuentas registradas mientras no se recargue la página (FR-014).
 */
export class InMemoryRegistrationGateway implements RegistrationGateway {
  private readonly accounts: DemoAccount[] | null;
  private readonly delayMs: number;

  constructor(accounts: DemoAccount[] | null, options: { delayMs?: number } = {}) {
    this.accounts = accounts;
    this.delayMs = options.delayMs ?? DEFAULT_DELAY_MS;
  }

  async register(account: DemoAccount): Promise<RegistrationResult> {
    await wait(this.delayMs);
    try {
      if (!this.accounts) return { kind: 'unavailable' };
      // La comprobación y la inserción son síncronas tras la espera: dos envíos casi simultáneos
      // no pueden crear el mismo correo dos veces.
      const email = normalizeEmail(account.email);
      if (this.accounts.some((candidate) => normalizeEmail(candidate.email) === email)) {
        return { kind: 'email-taken' };
      }
      this.accounts.push(account);
      return { kind: 'success', displayName: account.displayName };
    } catch {
      return { kind: 'unavailable' };
    }
  }
}
