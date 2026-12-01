import type { RegistrationGateway } from '@/application/ports/RegistrationGateway';
import type { Account } from '@/domain/account';
import type { DemoAccount } from '@/domain/auth';
import { TEST_ACCOUNT, VALID_REGISTRATION } from '../fixtures';

type Options = { delayMs?: number };
type RegistrationGatewayFactory = (
  accounts: readonly DemoAccount[] | null,
  options?: Options,
) => RegistrationGateway;

const newAccount = (overrides: Partial<Account> = {}): Account => ({
  email: VALID_REGISTRATION.email,
  password: VALID_REGISTRATION.password,
  displayName: 'Diego Martínez',
  role: 'Cliente',
  ...overrides,
});

/** Comportamiento obligatorio de todo RegistrationGateway (contracts/registration-gateway.md, G1–G3, G5, G6). */
export function registrationGatewayContract(create: RegistrationGatewayFactory) {
  describe('contrato RegistrationGateway', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('G1: correo no existente → created', async () => {
      const result = await create([TEST_ACCOUNT], { delayMs: 0 }).register(newAccount());
      expect(result).toEqual({ kind: 'created' });
    });

    it('G2: correo ya registrado (también con otras mayúsculas) → email-taken', async () => {
      const gateway = create([TEST_ACCOUNT], { delayMs: 0 });
      await gateway.register(newAccount());

      expect(
        await gateway.register(newAccount({ email: ' DIEGO.MARTINEZ@example.test ' })),
      ).toEqual({ kind: 'email-taken' });
    });

    it('G2: el correo de una cuenta de demostración cuenta como ya registrado', async () => {
      const result = await create([TEST_ACCOUNT], { delayMs: 0 }).register(
        newAccount({ email: TEST_ACCOUNT.email.toUpperCase() }),
      );
      expect(result).toEqual({ kind: 'email-taken' });
    });

    it('G3: almacén no disponible → unavailable', async () => {
      expect(await create(null, { delayMs: 0 }).register(newAccount())).toEqual({
        kind: 'unavailable',
      });
    });

    it.each([
      ['created', [TEST_ACCOUNT], newAccount()],
      ['email-taken', [TEST_ACCOUNT], newAccount({ email: TEST_ACCOUNT.email })],
      ['unavailable', null, newAccount()],
    ])('G5: el resultado %s nunca contiene la contraseña', async (_label, accounts, account) => {
      const result = await create(accounts, { delayMs: 0 }).register(account);
      expect(JSON.stringify(result)).not.toContain(account.password);
    });

    it.each([
      ['created', [TEST_ACCOUNT], newAccount()],
      ['email-taken', [TEST_ACCOUNT], newAccount({ email: TEST_ACCOUNT.email })],
      ['unavailable', null, newAccount()],
    ])(
      'G6 FR-011: %s espera exactamente 1000 ms por defecto',
      async (_label, accounts, account) => {
        vi.useFakeTimers();
        const onResolve = vi.fn();
        void create(accounts).register(account).then(onResolve);

        await vi.advanceTimersByTimeAsync(999);
        expect(onResolve).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(1);
        expect(onResolve).toHaveBeenCalledOnce();
      },
    );
  });
}
