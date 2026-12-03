import type { DemoAccount } from '@/domain/auth';
import type { RegistrationInput } from '@/domain/registration';
import type { RegistrationGateway } from './ports/RegistrationGateway';
import { createRegister } from './register';

const VALID_INPUT: RegistrationInput = {
  fullName: 'Ada Lovelace',
  email: ' ADA@EXAMPLE.TEST ',
  password: 'password1',
  confirmPassword: 'password1',
  acceptedTerms: true,
};

describe('createRegister', () => {
  it('normalizes the email and forwards only the account data', async () => {
    const registerAccount = vi.fn().mockResolvedValue({ kind: 'created' as const });
    const gateway: RegistrationGateway = { register: registerAccount };

    await expect(createRegister(gateway)(VALID_INPUT)).resolves.toEqual({ kind: 'created' });
    expect(registerAccount).toHaveBeenCalledWith({
      email: 'ada@example.test',
      password: 'password1',
      displayName: 'Ada Lovelace',
    } satisfies DemoAccount);
  });

  it('rejects invalid input without calling the gateway', async () => {
    const gateway: RegistrationGateway = {
      register: vi.fn().mockResolvedValue({ kind: 'created' }),
    };

    const result = await createRegister(gateway)({ ...VALID_INPUT, acceptedTerms: false });

    expect(result.kind).toBe('invalid');
    expect(gateway.register).not.toHaveBeenCalled();
    expect(JSON.stringify(result)).not.toContain(VALID_INPUT.password);
  });

  it.each([{ kind: 'email-already-registered' as const }, { kind: 'unavailable' as const }])(
    'returns the gateway result $kind explicitly',
    async (gatewayResult) => {
      const gateway: RegistrationGateway = {
        register: vi.fn().mockResolvedValue(gatewayResult),
      };

      await expect(createRegister(gateway)(VALID_INPUT)).resolves.toEqual(gatewayResult);
    },
  );
});
