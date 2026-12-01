import { authGatewayContract } from '@/test/contracts/authGatewayContract';
import { TEST_ACCOUNT, VALID_REGISTRATION } from '@/test/fixtures';
import { InMemoryAccountStore } from './InMemoryAccountStore';
import { InMemoryAuthGateway } from './InMemoryAuthGateway';

describe('InMemoryAuthGateway (contracts/auth-gateway.md)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  authGatewayContract(
    (accounts) => new InMemoryAuthGateway(new InMemoryAccountStore(accounts), { delayMs: 0 }),
  );

  it('C5: una excepción interna → unavailable sin rechazar la promesa', async () => {
    class BrokenStore extends InMemoryAccountStore {
      override findByEmail(): never {
        throw new Error('boom');
      }
    }
    const gateway = new InMemoryAuthGateway(new BrokenStore([TEST_ACCOUNT]), { delayMs: 0 });

    await expect(gateway.authenticate({ email: 'a@b.co', password: 'whatever1' })).resolves.toEqual(
      { kind: 'unavailable' },
    );
  });

  it('FR-008: espera delayMs antes de responder (1000 ms por defecto)', async () => {
    vi.useFakeTimers();
    const onResolve = vi.fn();
    new InMemoryAuthGateway(new InMemoryAccountStore([TEST_ACCOUNT]))
      .authenticate({ email: TEST_ACCOUNT.email, password: TEST_ACCOUNT.password })
      .then(onResolve);
    await vi.advanceTimersByTimeAsync(999);
    expect(onResolve).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onResolve).toHaveBeenCalledOnce();
  });

  it('US1/AC5 FR-013: una cuenta añadida al almacén después puede iniciar sesión sin recargar', async () => {
    const store = new InMemoryAccountStore([TEST_ACCOUNT]);
    const gateway = new InMemoryAuthGateway(store, { delayMs: 0 });
    store.add({
      email: VALID_REGISTRATION.email,
      password: VALID_REGISTRATION.password,
      displayName: 'Diego Martínez',
      role: 'Cliente',
    });

    const result = await gateway.authenticate({
      email: ` ${VALID_REGISTRATION.email.toUpperCase()} `,
      password: VALID_REGISTRATION.password,
    });

    expect(result).toEqual({ kind: 'success', displayName: 'Diego Martínez' });
  });
});
