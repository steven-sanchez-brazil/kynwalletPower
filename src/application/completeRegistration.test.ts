import { completeRegistration } from './completeRegistration';

const valid = {
  fullName: 'Ana Perez',
  email: 'ana@example.com',
  password: 'password',
  confirmation: 'password',
  termsAccepted: true,
};

describe('application · completeRegistration', () => {
  it('devuelve valid sin persistir ni exponer la contraseña', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const result = completeRegistration(valid);
    expect(result).toEqual({ status: 'valid' });
    expect(setItem).not.toHaveBeenCalled();
    expect(JSON.stringify(result)).not.toContain(valid.password);
    setItem.mockRestore();
  });

  it('devuelve invalid sin resultado válido', () => {
    expect(completeRegistration({ ...valid, email: 'usuario@' })).toMatchObject({
      status: 'invalid',
    });
  });
});
