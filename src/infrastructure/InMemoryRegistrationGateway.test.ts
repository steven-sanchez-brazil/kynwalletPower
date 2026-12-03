import { TEST_ACCOUNT } from '@/test/fixtures';
import type { DemoAccount } from '@/domain/auth';
import { InMemoryDemoAccountStore } from './InMemoryDemoAccountStore';
import { InMemoryRegistrationGateway } from './InMemoryRegistrationGateway';

const NEW_ACCOUNT: DemoAccount = {
  email: 'ada@example.test',
  password: 'password1',
  displayName: 'Ada Lovelace',
};

describe('InMemoryRegistrationGateway (contracts/registration-gateway.md)', () => {
  it('returns created after adding an account to the shared store', async () => {
    const store = new InMemoryDemoAccountStore([TEST_ACCOUNT]);
    const gateway = new InMemoryRegistrationGateway(store);

    await expect(gateway.register(NEW_ACCOUNT)).resolves.toEqual({ kind: 'created' });
    expect(store.getAccounts()).toContainEqual(NEW_ACCOUNT);
  });

  it('returns a duplicate result and leaves the original account unchanged', async () => {
    const store = new InMemoryDemoAccountStore([NEW_ACCOUNT]);
    const gateway = new InMemoryRegistrationGateway(store);

    await expect(gateway.register({ ...NEW_ACCOUNT, email: 'ADA@EXAMPLE.TEST' })).resolves.toEqual({
      kind: 'email-already-registered',
    });
    expect(store.getAccounts()).toEqual([NEW_ACCOUNT]);
  });

  it('returns unavailable when the store has no demo configuration', async () => {
    const gateway = new InMemoryRegistrationGateway(new InMemoryDemoAccountStore(null));

    await expect(gateway.register(NEW_ACCOUNT)).resolves.toEqual({ kind: 'unavailable' });
  });
});
