import type { AuthGateway } from '@/application/ports/AuthGateway';
import type { AuthResult, LoginCredentials } from '@/domain/auth';
import { normalizeEmail } from '@/domain/validation';
import { InMemoryDemoAccountStore } from './InMemoryDemoAccountStore';

const DEFAULT_DELAY_MS = 1000;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Autenticación simulada en memoria (contracts/auth-gateway.md, research.md R5). */
export class InMemoryAuthGateway implements AuthGateway {
  private readonly delayMs: number;

  constructor(
    private readonly accountStore: InMemoryDemoAccountStore,
    options: { delayMs?: number } = {},
  ) {
    this.delayMs = options.delayMs ?? DEFAULT_DELAY_MS;
  }

  async authenticate(credentials: LoginCredentials): Promise<AuthResult> {
    await wait(this.delayMs);
    try {
      const accounts = this.accountStore.getAccounts();
      if (!accounts) return { kind: 'unavailable' };
      const email = normalizeEmail(credentials.email);
      const account = accounts.find((candidate) => normalizeEmail(candidate.email) === email);
      // Correo inexistente y contraseña incorrecta producen el mismo resultado (FR-010).
      if (!account || account.password !== credentials.password) {
        return { kind: 'invalid-credentials' };
      }
      return { kind: 'success', displayName: account.displayName };
    } catch {
      return { kind: 'unavailable' };
    }
  }
}
