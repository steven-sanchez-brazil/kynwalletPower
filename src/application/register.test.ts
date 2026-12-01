import type { RegistrationResult } from '@/domain/registration';
import type { RegistrationGateway } from './ports/RegistrationGateway';
import { createRegister } from './register';

const gatewayReturning = (result: RegistrationResult): RegistrationGateway => ({
  register: vi.fn().mockResolvedValue(result),
});

describe('createRegister (contracts/register-gateway.md)', () => {
  it('U1: delega con el correo y el nombre normalizados y la contraseña sin modificar', async () => {
    const gateway = gatewayReturning({ kind: 'success', displayName: 'Ana Ruiz' });
    await createRegister(gateway)({
      fullName: '  Ana   Ruiz ',
      email: ' Ana.Ruiz@Example.test ',
      password: ' con espacios ',
    });
    expect(gateway.register).toHaveBeenCalledWith({
      email: 'ana.ruiz@example.test',
      password: ' con espacios ',
      displayName: 'Ana Ruiz',
    });
  });

  it.each<RegistrationResult>([
    { kind: 'success', displayName: 'Ana Ruiz' },
    { kind: 'email-taken' },
    { kind: 'unavailable' },
  ])('U2: devuelve el resultado del gateway sin alterarlo (%o)', async (result) => {
    const register = createRegister(gatewayReturning(result));
    await expect(
      register({ fullName: 'Ana Ruiz', email: 'ana@example.test', password: 'secreto-123' }),
    ).resolves.toEqual(result);
  });

  it('U3: si el gateway rechaza la promesa devuelve unavailable', async () => {
    const gateway: RegistrationGateway = { register: vi.fn().mockRejectedValue(new Error('x')) };
    await expect(
      createRegister(gateway)({ fullName: 'Ana', email: 'a@b.co', password: 'secreto-123' }),
    ).resolves.toEqual({ kind: 'unavailable' });
  });

  it('U3: si el gateway lanza de forma síncrona devuelve unavailable', async () => {
    const gateway: RegistrationGateway = {
      register: vi.fn(() => {
        throw new Error('x');
      }),
    };
    await expect(
      createRegister(gateway)({ fullName: 'Ana', email: 'a@b.co', password: 'secreto-123' }),
    ).resolves.toEqual({ kind: 'unavailable' });
  });

  it('U4: el resultado no contiene la contraseña', async () => {
    const register = createRegister(gatewayReturning({ kind: 'success', displayName: 'Ana' }));
    const result = await register({
      fullName: 'Ana',
      email: 'ana@example.test',
      password: 'contraseña-secreta-777',
    });
    expect(JSON.stringify(result)).not.toContain('contraseña-secreta-777');
  });
});
