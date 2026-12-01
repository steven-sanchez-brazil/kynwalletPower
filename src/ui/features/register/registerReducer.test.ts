import { VALID_REGISTRATION } from '@/test/fixtures';
import {
  initialRegisterState,
  registerReducer,
  type RegisterAction,
  type RegisterState,
} from './registerReducer';

const run = (actions: RegisterAction[], from: RegisterState = initialRegisterState) =>
  actions.reduce(registerReducer, from);

const filled = (): RegisterState => ({
  ...initialRegisterState,
  values: { ...VALID_REGISTRATION },
});

describe('registerReducer (data-model.md RegisterFormState)', () => {
  it('estado inicial: editando, campos vacíos, sin errores, términos sin marcar', () => {
    expect(initialRegisterState).toMatchObject({
      status: 'editing',
      values: { fullName: '', email: '', password: '', confirmPassword: '', acceptedTerms: false },
      fieldErrors: {},
      formError: null,
      notice: null,
    });
  });

  it('FR-008: change no muestra el error de un campo que aún no se ha tocado', () => {
    const state = run([{ type: 'change', field: 'email', value: 'usuario@' }]);

    expect(state.values.email).toBe('usuario@');
    expect(state.fieldErrors).toEqual({});
  });

  it('US2/AC2 FR-008: blur marca el campo y muestra su error', () => {
    const state = run([
      { type: 'change', field: 'email', value: 'usuario@' },
      { type: 'blur', field: 'email' },
    ]);

    expect(state.fieldErrors.email).toBe('Ingresa un correo electrónico válido');
  });

  it('US2/AC6: al corregir el valor el error del campo desaparece', () => {
    const state = run([
      { type: 'change', field: 'email', value: 'usuario@' },
      { type: 'blur', field: 'email' },
      { type: 'change', field: 'email', value: 'usuario@example.test' },
    ]);

    expect(state.fieldErrors.email).toBeUndefined();
  });

  it('US2/AC6: marcar la casilla de términos quita su error', () => {
    const state = run([
      { type: 'blur', field: 'acceptedTerms' },
      { type: 'toggleTerms', checked: true },
    ]);

    expect(state.values.acceptedTerms).toBe(true);
    expect(state.fieldErrors.acceptedTerms).toBeUndefined();
  });

  it('US2/AC1: submit con errores marca todos los campos, muestra los 5 errores y no pasa a submitting', () => {
    const state = run([{ type: 'submit' }]);

    expect(state.status).toBe('editing');
    expect(Object.keys(state.fieldErrors).sort()).toEqual([
      'acceptedTerms',
      'confirmPassword',
      'email',
      'fullName',
      'password',
    ]);
  });

  it('US1/AC2: submit con datos válidos pasa a submitting y limpia avisos', () => {
    const state = run([{ type: 'submit' }], { ...filled(), notice: 'Próximamente' });

    expect(state.status).toBe('submitting');
    expect(state.fieldErrors).toEqual({});
    expect(state.notice).toBeNull();
    expect(state.formError).toBeNull();
  });

  it('US1/AC2: un segundo submit mientras se envía se ignora', () => {
    const submitting = run([{ type: 'submit' }], filled());

    expect(registerReducer(submitting, { type: 'submit' })).toBe(submitting);
  });

  it('Edge US2/AC4: cambiar la contraseña reevalúa la confirmación ya tocada', () => {
    const state = run([
      { type: 'change', field: 'password', value: 'fixture-pass-02' },
      { type: 'change', field: 'confirmPassword', value: 'fixture-pass-02' },
      { type: 'blur', field: 'confirmPassword' },
      { type: 'change', field: 'password', value: 'otra-clave-99' },
    ]);

    expect(state.fieldErrors.confirmPassword).toBe('Las contraseñas no coinciden');
  });

  it('US2/AC8: rejected vuelve a editing con formError y conserva TODOS los valores', () => {
    const submitting = run([{ type: 'submit' }], filled());

    const state = registerReducer(submitting, { type: 'result', result: { kind: 'rejected' } });

    expect(state.status).toBe('editing');
    expect(state.formError).toBe('rejected');
    expect(state.values).toEqual(VALID_REGISTRATION);
    expect(state.fieldErrors).toEqual({});
  });

  it('FR-022: unavailable vuelve a editing con formError y conserva los valores', () => {
    const submitting = run([{ type: 'submit' }], filled());

    const state = registerReducer(submitting, { type: 'result', result: { kind: 'unavailable' } });

    expect(state.formError).toBe('unavailable');
    expect(state.values).toEqual(VALID_REGISTRATION);
  });

  it('US2/AC8: modificar cualquier campo limpia el formError', () => {
    const rejected = run(
      [
        { type: 'submit' },
        { type: 'result', result: { kind: 'rejected' } },
        { type: 'change', field: 'fullName', value: 'Otro Nombre' },
      ],
      filled(),
    );

    expect(rejected.formError).toBeNull();
  });

  it('US2/AC1: un resultado invalid del caso de uso muestra sus errores y vuelve a editing', () => {
    const state = run(
      [
        { type: 'submit' },
        {
          type: 'result',
          result: { kind: 'invalid', errors: { email: 'Ingresa un correo electrónico válido' } },
        },
      ],
      filled(),
    );

    expect(state.status).toBe('editing');
    expect(state.fieldErrors.email).toBe('Ingresa un correo electrónico válido');
  });

  it('US4/AC1: showNotice fija el aviso "Próximamente" sin tocar los datos', () => {
    const state = run([{ type: 'showNotice', message: 'Próximamente' }], filled());

    expect(state.notice).toBe('Próximamente');
    expect(state.values).toEqual(VALID_REGISTRATION);
  });

  it('US1/AC1: result success mantiene el estado de envío (la pantalla navega a /login)', () => {
    const submitting = run([{ type: 'submit' }], filled());

    const state = registerReducer(submitting, { type: 'result', result: { kind: 'success' } });

    expect(state.status).toBe('submitting');
  });
});
