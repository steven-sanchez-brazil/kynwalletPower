import { validateRegistrationAttempt } from './registration';

const valid = {
  fullName: 'Ana Perez',
  email: 'ana@example.com',
  password: 'password',
  confirmation: 'password',
  termsAccepted: true,
};

describe('domain · validación de registro', () => {
  it('rechaza nombre vacío o solo espacios', () => {
    expect(validateRegistrationAttempt({ ...valid, fullName: '   ' }).fullName).toBeDefined();
  });

  it('rechaza correos vacíos, incompletos y mayores de 254 caracteres', () => {
    expect(validateRegistrationAttempt({ ...valid, email: '' }).email).toBeDefined();
    expect(validateRegistrationAttempt({ ...valid, email: 'usuario@' }).email).toBeDefined();
    expect(validateRegistrationAttempt({ ...valid, email: 'usuario.com' }).email).toBeDefined();
    expect(
      validateRegistrationAttempt({
        ...valid,
        email: `${'a'.repeat(243)}@example.com`,
      }).email,
    ).toBeDefined();
  });

  it('aplica los límites de contraseña de 8 y 128 caracteres', () => {
    expect(
      validateRegistrationAttempt({ ...valid, password: '1234567', confirmation: '1234567' })
        .password,
    ).toBeDefined();
    expect(
      validateRegistrationAttempt({ ...valid, password: '12345678', confirmation: '12345678' })
        .password,
    ).toBeUndefined();
    const password128 = 'a'.repeat(128);
    expect(
      validateRegistrationAttempt({ ...valid, password: password128, confirmation: password128 })
        .password,
    ).toBeUndefined();
    const password129 = 'a'.repeat(129);
    expect(
      validateRegistrationAttempt({ ...valid, password: password129, confirmation: password129 })
        .password,
    ).toBeDefined();
  });

  it('exige confirmación exactamente igual y términos aceptados', () => {
    expect(
      validateRegistrationAttempt({ ...valid, confirmation: 'Password' }).confirmation,
    ).toBeDefined();
    expect(
      validateRegistrationAttempt({ ...valid, termsAccepted: false }).termsAccepted,
    ).toBeDefined();
  });

  it('devuelve {} para un intento válido', () => {
    expect(validateRegistrationAttempt(valid)).toEqual({});
  });
});
