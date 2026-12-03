import { TEST_ACCOUNT } from '@/test/fixtures';
import type { DemoAccount } from '@/domain/auth';
import { InMemoryDemoAccountStore } from './InMemoryDemoAccountStore';

const NEW_ACCOUNT: DemoAccount = {
  email: 'ada@example.test',
  password: 'password1',
  displayName: 'Ada Lovelace',
};

describe('InMemoryDemoAccountStore', () => {
  it('adds an account to the collection shared with authentication', () => {
    const store = new InMemoryDemoAccountStore([TEST_ACCOUNT]);

    expect(store.addAccount(NEW_ACCOUNT)).toBe('created');
    expect(store.getAccounts()).toEqual([TEST_ACCOUNT, NEW_ACCOUNT]);
  });

  it('rejects a normalized duplicate without replacing the existing account', () => {
    const store = new InMemoryDemoAccountStore([NEW_ACCOUNT]);

    expect(store.addAccount({ ...NEW_ACCOUNT, email: ' ADA@EXAMPLE.TEST ' })).toBe(
      'email-already-registered',
    );
    expect(store.getAccounts()).toEqual([NEW_ACCOUNT]);
  });

  it('does not add accounts when demo configuration is unavailable', () => {
    const store = new InMemoryDemoAccountStore(null);

    expect(store.addAccount(NEW_ACCOUNT)).toBe('unavailable');
    expect(store.getAccounts()).toBeNull();
  });

  it('does not retain an account in a new store instance', () => {
    const currentSession = new InMemoryDemoAccountStore([]);
    currentSession.addAccount(NEW_ACCOUNT);

    expect(new InMemoryDemoAccountStore([]).getAccounts()).toEqual([]);
  });
});
