import type { DemoAccount } from '@/domain/auth';
import { TEST_ACCOUNT, TEST_REGISTRATION } from '@/test/fixtures';
import { InMemoryAuthGateway } from './InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from './InMemoryRegistrationGateway';

const NEW_ACCOUNT: DemoAccount = {
  email: TEST_REGISTRATION.email,
  password: TEST_REGISTRATION.password,
  displayName: TEST_REGISTRATION.fullName,
};

/** Crea los dos gateways sobre la MISMA colección, como hace la raíz de composición. */
function gateways(accounts: DemoAccount[] = [TEST_ACCOUNT]) {
  return {
    accounts,
    registration: new InMemoryRegistrationGateway(accounts, { delayMs: 0 }),
    auth: new InMemoryAuthGateway(accounts, { delayMs: 0 }),
  };
}

describe('InMemoryRegistrationGateway (contracts/register-gateway.md)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('R1: un correo nuevo añade la cuenta y devuelve success con el nombre', async () => {
    const { accounts, registration } = gateways();
    const result = await registration.register(NEW_ACCOUNT);
    expect(result).toEqual({ kind: 'success', displayName: 'Ana Ruiz' });
    expect(accounts).toHaveLength(2);
    expect(accounts[1]).toEqual(NEW_ACCOUNT);
  });

  it('FR-010: con delayMs 1000 no resuelve antes de 1000 ms', async () => {
    vi.useFakeTimers();
    const slow = new InMemoryRegistrationGateway([TEST_ACCOUNT], { delayMs: 1000 });
    let settled = false;
    void slow.register(NEW_ACCOUNT).then(() => {
      settled = true;
    });
    await vi.advanceTimersByTimeAsync(999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(settled).toBe(true);
  });

  it('FR-010: la espera por defecto es de 1000 ms', async () => {
    vi.useFakeTimers();
    const slow = new InMemoryRegistrationGateway([TEST_ACCOUNT]);
    let settled = false;
    void slow.register(NEW_ACCOUNT).then(() => {
      settled = true;
    });
    await vi.advanceTimersByTimeAsync(999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(settled).toBe(true);
  });

  it('US1-7: tras registrar, el gateway de autenticación reconoce la cuenta', async () => {
    const { registration, auth } = gateways();
    await registration.register(NEW_ACCOUNT);
    const result = await auth.authenticate({
      email: '  ANA.Ruiz@Example.test ',
      password: NEW_ACCOUNT.password,
    });
    expect(result).toEqual({ kind: 'success', displayName: 'Ana Ruiz' });
  });

  it('US1-8: la cuenta registrada con otra contraseña → invalid-credentials', async () => {
    const { registration, auth } = gateways();
    await registration.register(NEW_ACCOUNT);
    const result = await auth.authenticate({
      email: NEW_ACCOUNT.email,
      password: 'otra-clave-99',
    });
    expect(result).toEqual({ kind: 'invalid-credentials' });
  });

  it('US1-9, FR-015: con una colección nueva (recarga) la cuenta ya no existe', async () => {
    await gateways().registration.register(NEW_ACCOUNT);
    const reloaded = gateways();
    const result = await reloaded.auth.authenticate({
      email: NEW_ACCOUNT.email,
      password: NEW_ACCOUNT.password,
    });
    expect(result).toEqual({ kind: 'invalid-credentials' });
    expect(reloaded.accounts).toEqual([TEST_ACCOUNT]);
  });

  it('R6: el resultado no contiene la contraseña', async () => {
    const { registration } = gateways();
    const result = await registration.register(NEW_ACCOUNT);
    expect(JSON.stringify(result)).not.toContain(NEW_ACCOUNT.password);
  });
});

describe('InMemoryRegistrationGateway · US3 resultados alternos (R2 a R5)', () => {
  it('R2: el correo de una cuenta de demostración → email-taken sin añadir nada', async () => {
    const { accounts, registration } = gateways();
    const result = await registration.register({ ...NEW_ACCOUNT, email: TEST_ACCOUNT.email });
    expect(result).toEqual({ kind: 'email-taken' });
    expect(accounts).toEqual([TEST_ACCOUNT]);
  });

  it('R2: el correo registrado antes en la sesión → email-taken', async () => {
    const { accounts, registration } = gateways();
    await registration.register(NEW_ACCOUNT);
    const result = await registration.register({ ...NEW_ACCOUNT, displayName: 'Otra Persona' });
    expect(result).toEqual({ kind: 'email-taken' });
    expect(accounts).toHaveLength(2);
  });

  it.each([
    ['con mayúsculas', 'ANA.RUIZ@EXAMPLE.TEST'],
    ['con espacios periféricos', '  ana.ruiz@example.test '],
  ])('R3: el mismo correo %s se detecta como existente', async (_label, email) => {
    const { registration } = gateways();
    await registration.register(NEW_ACCOUNT);
    expect(await registration.register({ ...NEW_ACCOUNT, email })).toEqual({
      kind: 'email-taken',
    });
  });

  it('R3: el correo de una cuenta de demostración con otra capitalización → email-taken', async () => {
    const { registration } = gateways();
    const result = await registration.register({
      ...NEW_ACCOUNT,
      email: ` ${TEST_ACCOUNT.email.toUpperCase()} `,
    });
    expect(result).toEqual({ kind: 'email-taken' });
  });

  it('R2: dos registros simultáneos del mismo correo solo crean una cuenta', async () => {
    const { accounts, registration } = gateways();
    const results = await Promise.all([
      registration.register(NEW_ACCOUNT),
      registration.register(NEW_ACCOUNT),
    ]);
    expect(results.map((result) => result.kind).sort()).toEqual(['email-taken', 'success']);
    expect(accounts).toHaveLength(2);
  });

  it('R4: sin configuración de cuentas (null) → unavailable y no crea nada', async () => {
    const registration = new InMemoryRegistrationGateway(null, { delayMs: 0 });
    await expect(registration.register(NEW_ACCOUNT)).resolves.toEqual({ kind: 'unavailable' });
  });

  it('R5: si la colección lanza al escribir → unavailable sin rechazar la promesa', async () => {
    const frozen = Object.freeze([TEST_ACCOUNT]) as unknown as DemoAccount[];
    const registration = new InMemoryRegistrationGateway(frozen, { delayMs: 0 });
    await expect(registration.register(NEW_ACCOUNT)).resolves.toEqual({ kind: 'unavailable' });
  });
});
