import { VALID_REGISTRATION, makeRegistration } from '@/test/fixtures';
import {
  FIXED_NOW,
  FakeEventLogger,
  FakeRegistrationGateway,
  fixedClock,
} from '@/test/registrationFakes';
import type { RegistrationOutcome } from './ports/RegistrationGateway';
import { createRegisterUser } from './registerUser';

function setup(outcome: RegistrationOutcome | Error = { kind: 'created' }) {
  const gateway = new FakeRegistrationGateway(outcome);
  const logger = new FakeEventLogger();
  const registerUser = createRegisterUser({ gateway, logger, now: fixedClock });
  return { gateway, logger, registerUser };
}

describe('registerUser · validación (contracts/registration-gateway.md U1)', () => {
  it.each([
    ['US2/AC1', makeRegistration({ fullName: '', email: '', password: '', confirmPassword: '' })],
    ['US2/AC2', makeRegistration({ email: 'usuario@' })],
    ['US2/AC3', makeRegistration({ password: '1234567', confirmPassword: '1234567' })],
    ['US2/AC4', makeRegistration({ confirmPassword: 'otra-clave-99' })],
    ['US2/AC5', makeRegistration({ acceptedTerms: false })],
  ])(
    '%s: datos inválidos → invalid, sin llamar al gateway y con un evento validation-failed',
    async (_id, data) => {
      const { gateway, logger, registerUser } = setup();

      const result = await registerUser(data);

      expect(result.kind).toBe('invalid');
      if (result.kind === 'invalid') expect(Object.keys(result.errors).length).toBeGreaterThan(0);
      expect(gateway.calls).toHaveLength(0);
      expect(logger.events).toEqual([{ type: 'validation-failed', at: FIXED_NOW.toISOString() }]);
    },
  );
});

describe('registerUser · éxito (U2, U7)', () => {
  it('US1/AC1: datos válidos y gateway created → success y un evento account-created', async () => {
    const { logger, registerUser } = setup({ kind: 'created' });

    const result = await registerUser(VALID_REGISTRATION);

    expect(result).toEqual({ kind: 'success' });
    expect(logger.events).toEqual([{ type: 'account-created', at: FIXED_NOW.toISOString() }]);
  });

  it('US1/AC3: el gateway recibe correo normalizado, nombre recortado y rol "Cliente"', async () => {
    const { gateway, registerUser } = setup();

    await registerUser(
      makeRegistration({ email: '  Diego.Martinez@Example.TEST ', fullName: '  Diego Martínez ' }),
    );

    expect(gateway.calls).toEqual([
      {
        email: 'diego.martinez@example.test',
        password: 'fixture-pass-02',
        displayName: 'Diego Martínez',
        role: 'Cliente',
      },
    ]);
  });
});

describe('registerUser · rechazo y fallos (U3, U4, U5) [5.5]', () => {
  it('US2/AC8: email-taken → rejected sin causa y evento account-exists', async () => {
    const { logger, registerUser } = setup({ kind: 'email-taken' });

    const result = await registerUser(VALID_REGISTRATION);

    expect(result).toEqual({ kind: 'rejected' });
    expect(logger.events).toEqual([{ type: 'account-exists', at: FIXED_NOW.toISOString() }]);
  });

  it('FR-022: unavailable → unavailable y evento service-unavailable', async () => {
    const { logger, registerUser } = setup({ kind: 'unavailable' });

    expect(await registerUser(VALID_REGISTRATION)).toEqual({ kind: 'unavailable' });
    expect(logger.events).toEqual([{ type: 'service-unavailable', at: FIXED_NOW.toISOString() }]);
  });

  it('FR-022 [5.5]: un gateway que rechaza la promesa → unavailable, sin propagar el mensaje', async () => {
    const { logger, registerUser } = setup(new Error('conexión rota: secreto-interno'));

    const result = await registerUser(VALID_REGISTRATION);

    expect(result).toEqual({ kind: 'unavailable' });
    expect(JSON.stringify(result)).not.toContain('secreto-interno');
    expect(logger.events).toEqual([{ type: 'service-unavailable', at: FIXED_NOW.toISOString() }]);
  });
});

describe('registerUser · privilegios y datos personales (U6, U8)', () => {
  it('FR-024: un role enviado en la entrada no llega al gateway', async () => {
    const { gateway, registerUser } = setup();
    const hostile = { ...VALID_REGISTRATION, role: 'admin', isAdmin: true };

    await registerUser(hostile);

    const [account] = gateway.calls;
    expect(account?.role).toBe('Cliente');
    expect(Object.keys(account ?? {}).sort()).toEqual(['displayName', 'email', 'password', 'role']);
  });

  it.each([
    ['created', { kind: 'created' } as RegistrationOutcome],
    ['email-taken', { kind: 'email-taken' } as RegistrationOutcome],
    ['unavailable', { kind: 'unavailable' } as RegistrationOutcome],
  ])(
    'FR-025 FR-014: un solo evento {type, at} sin datos del usuario (%s)',
    async (_label, outcome) => {
      const { logger, registerUser } = setup(outcome);

      const result = await registerUser(VALID_REGISTRATION);

      expect(logger.events).toHaveLength(1);
      expect(Object.keys(logger.events[0] ?? {}).sort()).toEqual(['at', 'type']);
      const exposed = JSON.stringify([result, logger.events]);
      for (const secret of [
        VALID_REGISTRATION.fullName,
        VALID_REGISTRATION.email,
        VALID_REGISTRATION.password,
      ]) {
        expect(exposed).not.toContain(secret);
      }
    },
  );

  it('FR-025 FR-014: ni el resultado inválido ni su evento contienen los valores ingresados', async () => {
    const { logger, registerUser } = setup();
    const data = makeRegistration({ email: 'secreto@example.test', confirmPassword: 'otra' });

    const result = await registerUser(data);

    const exposed = JSON.stringify([result, logger.events]);
    expect(exposed).not.toContain('secreto@example.test');
    expect(exposed).not.toContain(data.password);
  });
});
