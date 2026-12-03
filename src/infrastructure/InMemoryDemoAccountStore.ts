import type { DemoAccount } from '@/domain/auth';
import { normalizeEmail } from '@/domain/validation';

export type AddAccountResult = 'created' | 'email-already-registered' | 'unavailable';

export class InMemoryDemoAccountStore {
  private readonly accounts: DemoAccount[] | null;

  constructor(initialAccounts: readonly DemoAccount[] | null) {
    this.accounts = initialAccounts ? [...initialAccounts] : null;
  }

  getAccounts(): readonly DemoAccount[] | null {
    return this.accounts ? [...this.accounts] : null;
  }

  addAccount(account: DemoAccount): AddAccountResult {
    if (!this.accounts) return 'unavailable';

    const email = normalizeEmail(account.email);
    if (this.accounts.some((existing) => normalizeEmail(existing.email) === email)) {
      return 'email-already-registered';
    }

    this.accounts.push({ ...account, email });
    return 'created';
  }
}
