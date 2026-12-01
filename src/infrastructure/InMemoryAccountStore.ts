import type { Account } from '@/domain/account';
import type { DemoAccount } from '@/domain/auth';
import { normalizeEmail } from '@/domain/validation';

/**
 * Almacén en memoria compartido por el inicio de sesión y el registro (research.md R4).
 * `null` representa la configuración de demostración inválida: el almacén no está disponible.
 */
export class InMemoryAccountStore {
  private readonly accounts: Account[] | null;

  constructor(demoAccounts: readonly DemoAccount[] | null) {
    this.accounts = demoAccounts
      ? demoAccounts.map((account) => ({ ...account, role: 'Cliente' as const }))
      : null;
  }

  isAvailable(): boolean {
    return this.accounts !== null;
  }

  /** Devuelve una copia: el estado interno no se puede mutar desde fuera. */
  findByEmail(email: string): Account | undefined {
    const normalized = normalizeEmail(email);
    const found = this.accounts?.find((account) => normalizeEmail(account.email) === normalized);
    return found ? { ...found } : undefined;
  }

  /** Devuelve false si el almacén no está disponible o el correo ya existe. */
  add(account: Account): boolean {
    if (!this.accounts || this.findByEmail(account.email)) return false;
    this.accounts.push({ ...account, email: normalizeEmail(account.email) });
    return true;
  }
}
