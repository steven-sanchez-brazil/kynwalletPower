import { initialRegisterState, registerReducer, type RegisterState } from './registerReducer';

const filled: RegisterState = {
  ...initialRegisterState,
  values: {
    fullName: 'Ana Ruiz',
    email: 'ana.ruiz@example.test',
    password: 'registro-pass-01',
    confirmPassword: 'registro-pass-01',
  },
  acceptedTerms: true,
};

const emptyTouched = initialRegisterState.touched;

describe('registerReducer · US3 resultados alternos del registro', () => {
  const submitting = registerReducer(filled, { type: 'submit' });

  it('estado inicial: sin error de envío', () => {
    expect(initialRegisterState.submitError).toBeNull();
  });

  it.each(['email-taken', 'unavailable'] as const)(
    'US3-3, FR-023: %s → submitError, conserva nombre, correo y casilla y vacía las contraseñas',
    (kind) => {
      const next = registerReducer(submitting, { type: 'result', result: { kind } });
      expect(next.status).toBe('submitError');
      expect(next.submitError).toBe(kind);
      expect(next.values).toEqual({
        fullName: 'Ana Ruiz',
        email: 'ana.ruiz@example.test',
        password: '',
        confirmPassword: '',
      });
      expect(next.acceptedTerms).toBe(true);
      expect(next.registeredName).toBeNull();
    },
  );

  it('las contraseñas vaciadas no muestran error hasta que el usuario las toque de nuevo', () => {
    const failed = registerReducer(submitting, { type: 'result', result: { kind: 'email-taken' } });
    expect(failed.fieldErrors).toEqual({});
    const afterBlur = registerReducer(failed, { type: 'blur', field: 'email' });
    expect(afterBlur.fieldErrors).toEqual({});
  });

  it.each([
    ['change', { type: 'change', field: 'fullName', value: 'Ana Ruiz Pérez' }],
    ['toggleTerms', { type: 'toggleTerms', checked: false }],
  ] as const)('US3-4: %s en submitError → editing sin mensaje', (_name, action) => {
    const failed = registerReducer(submitting, { type: 'result', result: { kind: 'email-taken' } });
    const next = registerReducer(failed, action);
    expect(next.status).toBe('editing');
    expect(next.submitError).toBeNull();
  });

  it('un nuevo envío válido tras el error vuelve a submitting y limpia el mensaje', () => {
    const failed = registerReducer(submitting, { type: 'result', result: { kind: 'email-taken' } });
    const retry = registerReducer(
      {
        ...failed,
        values: {
          ...failed.values,
          password: 'registro-pass-01',
          confirmPassword: 'registro-pass-01',
        },
      },
      { type: 'submit' },
    );
    expect(retry.status).toBe('submitting');
    expect(retry.submitError).toBeNull();
  });
});

describe('registerReducer · US2 Validar los campos antes de enviar', () => {
  it('estado inicial: ningún campo tocado y sin errores visibles', () => {
    expect(initialRegisterState.touched).toEqual({
      fullName: false,
      email: false,
      password: false,
      confirmPassword: false,
      acceptedTerms: false,
    });
    expect(initialRegisterState.fieldErrors).toEqual({});
  });

  it('FR-008: blur marca el campo como tocado y muestra solo su error', () => {
    const next = registerReducer(initialRegisterState, { type: 'blur', field: 'email' });
    expect(next.touched.email).toBe(true);
    expect(next.fieldErrors).toEqual({ email: 'Ingresa tu correo electrónico' });
  });

  it('FR-008: un campo sin tocar no muestra error aunque sea inválido', () => {
    const next = registerReducer(initialRegisterState, {
      type: 'change',
      field: 'fullName',
      value: 'A',
    });
    expect(next.fieldErrors).toEqual({});
  });

  it('US2-8: corregir el valor de un campo tocado oculta su mensaje', () => {
    const touched = registerReducer(initialRegisterState, { type: 'blur', field: 'email' });
    const invalid = registerReducer(touched, { type: 'change', field: 'email', value: 'usuario@' });
    expect(invalid.fieldErrors.email).toBe('Ingresa un correo electrónico válido');
    const fixed = registerReducer(invalid, {
      type: 'change',
      field: 'email',
      value: 'ana@example.test',
    });
    expect(fixed.fieldErrors.email).toBeUndefined();
  });

  it('FR-009: submit con errores se queda en editing y marca todo como tocado', () => {
    const next = registerReducer(initialRegisterState, { type: 'submit' });
    expect(next.status).toBe('editing');
    expect(next.touched).toEqual({
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
      acceptedTerms: true,
    });
    expect(Object.keys(next.fieldErrors)).toEqual([
      'fullName',
      'email',
      'password',
      'confirmPassword',
      'acceptedTerms',
    ]);
  });

  it('US2-6: cambiar la contraseña reevalúa la confirmación ya tocada', () => {
    const base: RegisterState = {
      ...filled,
      touched: { ...emptyTouched, password: true, confirmPassword: true },
    };
    const mismatch = registerReducer(base, {
      type: 'change',
      field: 'password',
      value: 'otra-clave-99',
    });
    expect(mismatch.fieldErrors.confirmPassword).toBe('Las contraseñas no coinciden');
    const matching = registerReducer(mismatch, {
      type: 'change',
      field: 'password',
      value: 'registro-pass-01',
    });
    expect(matching.fieldErrors.confirmPassword).toBeUndefined();
  });

  it('US2-7: marcar la casilla la da por tocada y quita su error; desmarcarla lo muestra', () => {
    const submitted = registerReducer(initialRegisterState, { type: 'submit' });
    expect(submitted.fieldErrors.acceptedTerms).toBe('Debes aceptar los términos y condiciones');
    const checked = registerReducer(submitted, { type: 'toggleTerms', checked: true });
    expect(checked.touched.acceptedTerms).toBe(true);
    expect(checked.fieldErrors.acceptedTerms).toBeUndefined();
    const unchecked = registerReducer(checked, { type: 'toggleTerms', checked: false });
    expect(unchecked.fieldErrors.acceptedTerms).toBe('Debes aceptar los términos y condiciones');
  });
});

describe('registerReducer · US6 avisos de funciones no disponibles', () => {
  it('estado inicial: sin aviso', () => {
    expect(initialRegisterState.notice).toBeNull();
  });

  it('FR-017: showNotice guarda el mensaje sin alterar valores ni casilla', () => {
    const next = registerReducer(filled, {
      type: 'showNotice',
      message: 'Función no disponible en esta demostración',
    });
    expect(next.notice).toBe('Función no disponible en esta demostración');
    expect(next.values).toEqual(filled.values);
    expect(next.acceptedTerms).toBe(true);
  });

  it('submit limpia el aviso', () => {
    const withNotice = registerReducer(filled, { type: 'showNotice', message: 'aviso' });
    expect(registerReducer(withNotice, { type: 'submit' }).notice).toBeNull();
    expect(
      registerReducer({ ...initialRegisterState, notice: 'aviso' }, { type: 'submit' }).notice,
    ).toBeNull();
  });
});

describe('registerReducer · US1 Crear una cuenta', () => {
  it('estado inicial: editing con todo vacío y la casilla sin marcar', () => {
    expect(initialRegisterState.status).toBe('editing');
    expect(initialRegisterState.values).toEqual({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    });
    expect(initialRegisterState.acceptedTerms).toBe(false);
    expect(initialRegisterState.registeredName).toBeNull();
  });

  it('change actualiza solo el campo indicado', () => {
    const next = registerReducer(initialRegisterState, {
      type: 'change',
      field: 'email',
      value: 'ana@example.test',
    });
    expect(next.values).toEqual({ ...initialRegisterState.values, email: 'ana@example.test' });
  });

  it('toggleTerms cambia la casilla', () => {
    const next = registerReducer(initialRegisterState, { type: 'toggleTerms', checked: true });
    expect(next.acceptedTerms).toBe(true);
  });

  it('US1-2: submit válido → submitting', () => {
    expect(registerReducer(filled, { type: 'submit' }).status).toBe('submitting');
  });

  it('FR-009: submit con datos inválidos → no pasa a submitting', () => {
    expect(registerReducer(initialRegisterState, { type: 'submit' }).status).toBe('editing');
  });

  it('FR-010: un segundo submit en submitting se ignora', () => {
    const submitting = registerReducer(filled, { type: 'submit' });
    expect(registerReducer(submitting, { type: 'submit' })).toBe(submitting);
  });

  it('US1-1: success → registered con el nombre recibido', () => {
    const submitting = registerReducer(filled, { type: 'submit' });
    const next = registerReducer(submitting, {
      type: 'result',
      result: { kind: 'success', displayName: 'Ana Ruiz' },
    });
    expect(next.status).toBe('registered');
    expect(next.registeredName).toBe('Ana Ruiz');
  });
});
