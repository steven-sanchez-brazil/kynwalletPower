import type { AuthGateway } from '@/application/ports/AuthGateway';
import type { DemoAccount } from '@/domain/auth';
import { TEST_ACCOUNT } from '../fixtures';

type AuthGatewayFactory = (accounts: readonly DemoAccount[] | null) => AuthGateway;

/** Comportamiento obligatorio de todo AuthGateway (001 · contracts/auth-gateway.md, C1–C4 y C6). */
export function authGatewayContract(create: AuthGatewayFactory) {
  describe('contrato AuthGateway', () => {
    it('C1: correo con mayúsculas y espacios + contraseña exacta → success', async () => {
      const result = await create([TEST_ACCOUNT]).authenticate({
        email: '  STEVEN.Luna@Example.test ',
        password: TEST_ACCOUNT.password,
      });
      expect(result).toEqual({ kind: 'success', displayName: 'Steven Luna' });
    });

    it.each([
      ['contraseña distinta', 'otra-clave-99'],
      ['diferencia de mayúsculas', 'FIXTURE-PASS-01'],
      ['espacios periféricos', ' fixture-pass-01 '],
    ])('C2: correo existente con %s → invalid-credentials', async (_label, password) => {
      const result = await create([TEST_ACCOUNT]).authenticate({
        email: TEST_ACCOUNT.email,
        password,
      });
      expect(result).toEqual({ kind: 'invalid-credentials' });
    });

    it('C3: correo inexistente → resultado idéntico a C2', async () => {
      const gateway = create([TEST_ACCOUNT]);
      const unknown = await gateway.authenticate({
        email: 'nadie@example.test',
        password: TEST_ACCOUNT.password,
      });
      const wrongPassword = await gateway.authenticate({
        email: TEST_ACCOUNT.email,
        password: 'otra-clave-99',
      });
      expect(unknown).toEqual(wrongPassword);
    });

    it('C4: configuración ausente → unavailable', async () => {
      const result = await create(null).authenticate({
        email: TEST_ACCOUNT.email,
        password: TEST_ACCOUNT.password,
      });
      expect(result).toEqual({ kind: 'unavailable' });
    });

    it('C6: el resultado nunca contiene la contraseña', async () => {
      const result = await create([TEST_ACCOUNT]).authenticate({
        email: TEST_ACCOUNT.email,
        password: TEST_ACCOUNT.password,
      });
      expect(JSON.stringify(result)).not.toContain(TEST_ACCOUNT.password);
    });
  });
}
