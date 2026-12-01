import { registrationGatewayContract } from '@/test/contracts/registrationGatewayContract';
import { TEST_ACCOUNT, VALID_REGISTRATION } from '@/test/fixtures';
import { InMemoryAccountStore } from './InMemoryAccountStore';
import { InMemoryRegistrationGateway } from './InMemoryRegistrationGateway';

describe('InMemoryRegistrationGateway (contracts/registration-gateway.md)', () => {
  registrationGatewayContract(
    (accounts, options) =>
      new InMemoryRegistrationGateway(new InMemoryAccountStore(accounts), options),
  );

  it('G1 FR-013: la cuenta creada queda guardada en el almacén compartido', async () => {
    const store = new InMemoryAccountStore([TEST_ACCOUNT]);
    const gateway = new InMemoryRegistrationGateway(store, { delayMs: 0 });

    await gateway.register({
      email: VALID_REGISTRATION.email,
      password: VALID_REGISTRATION.password,
      displayName: 'Diego Martínez',
      role: 'Cliente',
    });

    expect(store.findByEmail(VALID_REGISTRATION.email)?.displayName).toBe('Diego Martínez');
  });

  it('G2: email-taken no modifica el almacén', async () => {
    const store = new InMemoryAccountStore([TEST_ACCOUNT]);
    const gateway = new InMemoryRegistrationGateway(store, { delayMs: 0 });

    await gateway.register({
      email: TEST_ACCOUNT.email,
      password: 'otra-clave-99',
      displayName: 'Intruso',
      role: 'Cliente',
    });

    expect(store.findByEmail(TEST_ACCOUNT.email)?.displayName).toBe('Steven Luna');
    expect(store.findByEmail(TEST_ACCOUNT.email)?.password).toBe(TEST_ACCOUNT.password);
  });

  it('G4: una excepción interna → unavailable sin rechazar la promesa', async () => {
    class BrokenStore extends InMemoryAccountStore {
      override add(): never {
        throw new Error('boom: secreto-interno');
      }
    }
    const gateway = new InMemoryRegistrationGateway(new BrokenStore([TEST_ACCOUNT]), {
      delayMs: 0,
    });

    await expect(
      gateway.register({
        email: VALID_REGISTRATION.email,
        password: VALID_REGISTRATION.password,
        displayName: 'Diego Martínez',
        role: 'Cliente',
      }),
    ).resolves.toEqual({ kind: 'unavailable' });
  });
});
