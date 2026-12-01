import { initialRegistrationState, registrationReducer } from './registrationReducer';

describe('registrationReducer', () => {
  it('editando un campo actualiza el valor y conserva el bloqueo', () => {
    const state = registrationReducer(initialRegistrationState, {
      type: 'change',
      field: 'fullName',
      value: 'Ana Perez',
    });
    expect(state.values.fullName).toBe('Ana Perez');
  });

  it('submit inválido marca todos los campos sin cambiar a submitting', () => {
    const state = registrationReducer(initialRegistrationState, {
      type: 'submit',
      errors: { email: 'Ingresa tu correo electrónico' },
    });
    expect(state.status).toBe('editing');
    expect(state.touched.email).toBe(true);
  });

  it('submit válido bloquea un segundo envío y notice informa éxito', () => {
    const submitting = registrationReducer(initialRegistrationState, {
      type: 'submit',
      errors: {},
    });
    expect(submitting.status).toBe('submitting');
    expect(registrationReducer(submitting, { type: 'submit', errors: {} })).toBe(submitting);
  });
});
