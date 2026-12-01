import {
  REGISTRATION_FIELD_ORDER,
  createCustomerAccount,
  validateRegistration,
} from './registration';
import { VALID_REGISTRATION, makeRegistration } from '@/test/fixtures';

const nameError = (fullName: string) =>
  validateRegistration(makeRegistration({ fullName })).fullName;

describe('validateRegistration · nombre completo (data-model.md RegistrationData.fullName)', () => {
  it.each([[''], ['   '], ['\t\n ']])(
    'US2/AC1: nombre vacío o solo espacios (%j) → "Ingresa tu nombre completo"',
    (value) => {
      expect(nameError(value)).toBe('Ingresa tu nombre completo');
    },
  );

  it.each([
    ['1 carácter', 'A'],
    ['101 caracteres', 'a'.repeat(101)],
    ['dígitos', 'Ana123'],
    ['etiquetas HTML', '<b>x</b>'],
    ['punto y coma', 'Ana; Luis'],
    ['emoji', 'Ana 😀'],
    ['carácter de ancho cero', 'Ana\u200BLuna'],
  ])('US2/AC1: nombre con %s → "Ingresa un nombre válido"', (_label, value) => {
    expect(nameError(value)).toBe('Ingresa un nombre válido');
  });

  it.each([
    ['2 caracteres (mínimo)', 'Al'],
    ['100 caracteres (máximo)', 'a'.repeat(100)],
    ['tildes y ñ', 'Peña Núñez'],
    ['apóstrofe', "O'Connor"],
    ['guion', 'Ana-María'],
    ['punto', 'Dr. Luna'],
    ['espacios periféricos (se recortan)', '  Diego Martínez  '],
  ])('US1/AC1: acepta nombre con %s', (_label, value) => {
    expect(nameError(value)).toBeUndefined();
  });

  it('US2/AC1: el límite se mide tras recortar los espacios periféricos', () => {
    expect(nameError(` ${'a'.repeat(100)} `)).toBeUndefined();
    expect(nameError(` ${'a'.repeat(101)} `)).toBe('Ingresa un nombre válido');
  });
});

const emailError = (email: string) => validateRegistration(makeRegistration({ email })).email;

describe('validateRegistration · correo (data-model.md RegistrationData.email)', () => {
  it.each([[''], ['   ']])(
    'US2/AC1: correo vacío (%j) → "Ingresa tu correo electrónico"',
    (value) => {
      expect(emailError(value)).toBe('Ingresa tu correo electrónico');
    },
  );

  it.each([['usuario@'], ['usuario.com'], ['@dominio.com'], ['a b@dominio.com']])(
    'US2/AC2: correo sin formato válido (%s) → "Ingresa un correo electrónico válido"',
    (value) => {
      expect(emailError(value)).toBe('Ingresa un correo electrónico válido');
    },
  );

  it('US2/AC2 [5.1]: 254 caracteres es válido y 255 es inválido', () => {
    const domain = '@example.test';
    expect(emailError('a'.repeat(254 - domain.length) + domain)).toBeUndefined();
    expect(emailError('a'.repeat(255 - domain.length) + domain)).toBe(
      'Ingresa un correo electrónico válido',
    );
  });

  it('US1/AC3: acepta mayúsculas y espacios periféricos', () => {
    expect(emailError('  Diego.Martinez@Example.TEST ')).toBeUndefined();
  });
});

const passwordError = (password: string) =>
  validateRegistration(makeRegistration({ password, confirmPassword: password })).password;

describe('validateRegistration · contraseña (data-model.md RegistrationData.password)', () => {
  it('US2/AC1: contraseña vacía → "Ingresa tu contraseña"', () => {
    expect(passwordError('')).toBe('Ingresa tu contraseña');
  });

  it('US2/AC3: 7 caracteres → "La contraseña debe tener al menos 8 caracteres"', () => {
    expect(passwordError('1234567')).toBe('La contraseña debe tener al menos 8 caracteres');
  });

  it.each([
    ['8 caracteres (mínimo)', 8],
    ['128 caracteres (máximo)', 128],
  ])('US1/AC1 [5.1]: acepta %s', (_label, length) => {
    expect(passwordError('a'.repeat(length))).toBeUndefined();
  });

  it('US2/AC3 [5.1]: 129 caracteres → "La contraseña no puede superar 128 caracteres"', () => {
    expect(passwordError('a'.repeat(129))).toBe('La contraseña no puede superar 128 caracteres');
  });

  it('US2/AC3: los espacios no se recortan (8 caracteres con espacios son válidos)', () => {
    expect(passwordError('  1234  ')).toBeUndefined();
    expect(passwordError('       ')).toBe('La contraseña debe tener al menos 8 caracteres');
  });
});

const confirmError = (password: string, confirmPassword: string) =>
  validateRegistration(makeRegistration({ password, confirmPassword })).confirmPassword;

describe('validateRegistration · confirmación (data-model.md RegistrationData.confirmPassword)', () => {
  it('US2/AC1: confirmación vacía → "Confirma tu contraseña"', () => {
    expect(confirmError('fixture-pass-02', '')).toBe('Confirma tu contraseña');
  });

  it.each([
    ['una letra distinta', 'fixture-pass-03'],
    ['diferencia de mayúsculas', 'FIXTURE-PASS-02'],
    ['un espacio al final', 'fixture-pass-02 '],
  ])('US2/AC4: confirmación con %s → "Las contraseñas no coinciden"', (_label, confirm) => {
    expect(confirmError('fixture-pass-02', confirm)).toBe('Las contraseñas no coinciden');
  });

  it('US1/AC1: confirmación idéntica → sin error', () => {
    expect(confirmError('fixture-pass-02', 'fixture-pass-02')).toBeUndefined();
  });

  it('Edge: si la contraseña cambia después de coincidir, se vuelve a evaluar la coincidencia', () => {
    const matching = makeRegistration();
    expect(validateRegistration(matching).confirmPassword).toBeUndefined();
    const changed = { ...matching, password: 'otra-clave-99' };
    expect(validateRegistration(changed).confirmPassword).toBe('Las contraseñas no coinciden');
  });
});

describe('validateRegistration · términos (data-model.md RegistrationData.acceptedTerms)', () => {
  it('US2/AC1 US2/AC5: sin marcar → "Debes aceptar los términos y condiciones" en acceptedTerms', () => {
    const errors = validateRegistration(makeRegistration({ acceptedTerms: false }));
    expect(errors.acceptedTerms).toBe('Debes aceptar los términos y condiciones');
  });

  it('US1/AC1: marcada → sin error', () => {
    expect(
      validateRegistration(makeRegistration({ acceptedTerms: true })).acceptedTerms,
    ).toBeUndefined();
  });
});

describe('validateRegistration · formulario completo', () => {
  const EMPTY = {
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  };

  it('US2/AC1: formulario vacío → error en exactamente los 5 campos', () => {
    const errors = validateRegistration(EMPTY);
    expect(Object.keys(errors).sort()).toEqual(
      ['acceptedTerms', 'confirmPassword', 'email', 'fullName', 'password'].sort(),
    );
  });

  it('US1/AC1: datos válidos → sin errores', () => {
    expect(validateRegistration(VALID_REGISTRATION)).toEqual({});
  });

  it('US2/AC1: expone el orden de foco de los campos (contracts/ui-register.md)', () => {
    expect(REGISTRATION_FIELD_ORDER).toEqual([
      'fullName',
      'email',
      'password',
      'confirmPassword',
      'acceptedTerms',
    ]);
  });

  it('US2/AC1: no muta la entrada', () => {
    const input = Object.freeze({ ...EMPTY });
    expect(() => validateRegistration(input)).not.toThrow();
    expect(input).toEqual(EMPTY);
  });

  it('FR-024: ignora propiedades ajenas como un rol enviado en la entrada', () => {
    const withRole = { ...VALID_REGISTRATION, role: 'admin' } as typeof VALID_REGISTRATION;
    expect(validateRegistration(withRole)).toEqual({});
  });
});

describe('validateRegistration · entrada hostil en el límite del sistema [5.1]', () => {
  const asString = (value: unknown) => value as string;

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['número', 42],
    ['objeto', {}],
    ['arreglo', ['a']],
  ])(
    'Edge [5.1]: un valor no string (%s) en cualquier campo de texto produce un error y no lanza',
    (_label, value) => {
      for (const field of ['fullName', 'email', 'password', 'confirmPassword'] as const) {
        const data = makeRegistration({ [field]: asString(value) });
        let errors: ReturnType<typeof validateRegistration> = {};
        expect(() => {
          errors = validateRegistration(data);
        }).not.toThrow();
        expect(errors[field]).toEqual(expect.any(String));
      }
    },
  );

  it.each([
    ['"true"', 'true'],
    ['1', 1],
    ['undefined', undefined],
  ])('Edge [5.1]: acceptedTerms distinto de `true` estricto (%s) se rechaza', (_label, value) => {
    const data = makeRegistration({ acceptedTerms: value as unknown as boolean });
    expect(validateRegistration(data).acceptedTerms).toBe(
      'Debes aceptar los términos y condiciones',
    );
  });

  it('Edge [5.1]: cadenas de 1 000 000 de caracteres se rechazan rápido, sin retroceso catastrófico', () => {
    const huge = 'a'.repeat(1_000_000);
    const started = performance.now();
    const errors = validateRegistration({
      fullName: huge,
      email: `${huge}@example.test`,
      password: huge,
      confirmPassword: huge,
      acceptedTerms: true,
    });
    expect(performance.now() - started).toBeLessThan(50);
    expect(errors.fullName).toBe('Ingresa un nombre válido');
    expect(errors.email).toBe('Ingresa un correo electrónico válido');
    expect(errors.password).toBe('La contraseña no puede superar 128 caracteres');
  });

  it('Edge [5.1]: patrones que podrían provocar retroceso en el correo se evalúan rápido', () => {
    const started = performance.now();
    validateRegistration(makeRegistration({ email: `${'a.'.repeat(120)}@${'b.'.repeat(5)}` }));
    expect(performance.now() - started).toBeLessThan(50);
  });

  it('Edge [5.1]: acentos combinados (NFD) en el nombre son válidos', () => {
    const nfd = 'Jose\u0301 Pen\u0303a'.normalize('NFD');
    expect(validateRegistration(makeRegistration({ fullName: nfd })).fullName).toBeUndefined();
  });

  it.each([
    ['inyección SQL', "Robert'); DROP TABLE users;--"],
    ['script', '<script>alert(1)</script>'],
  ])('Edge [5.1]: %s en el nombre se rechaza por la lista de permitidos', (_label, value) => {
    expect(validateRegistration(makeRegistration({ fullName: value })).fullName).toBe(
      'Ingresa un nombre válido',
    );
  });
});

describe('createCustomerAccount (data-model.md Account.email, Account.password, Account.displayName, Account.role)', () => {
  it('US1/AC1: devuelve la cuenta con rol fijo "Cliente" y exactamente 4 propiedades', () => {
    const account = createCustomerAccount(VALID_REGISTRATION);
    expect(account).toEqual({
      email: 'diego.martinez@example.test',
      password: 'fixture-pass-02',
      displayName: 'Diego Martínez',
      role: 'Cliente',
    });
    expect(Object.keys(account).sort()).toEqual(['displayName', 'email', 'password', 'role']);
  });

  it('US1/AC3: normaliza el correo (minúsculas, sin espacios) y recorta el nombre', () => {
    const account = createCustomerAccount(
      makeRegistration({ email: '  Diego.Martinez@Example.TEST ', fullName: '  Diego Martínez  ' }),
    );
    expect(account.email).toBe('diego.martinez@example.test');
    expect(account.displayName).toBe('Diego Martínez');
  });

  it('US1/AC1: la contraseña se conserva tal cual, sin recortar', () => {
    const account = createCustomerAccount(
      makeRegistration({ password: '  clave 1234  ', confirmPassword: '  clave 1234  ' }),
    );
    expect(account.password).toBe('  clave 1234  ');
  });

  it('FR-024: ignora un rol u otras propiedades extra de la entrada', () => {
    const hostile = {
      ...VALID_REGISTRATION,
      role: 'admin',
      isAdmin: true,
    } as typeof VALID_REGISTRATION;
    const account = createCustomerAccount(hostile);
    expect(account.role).toBe('Cliente');
    expect(account).not.toHaveProperty('isAdmin');
    expect(Object.keys(account)).toHaveLength(4);
  });

  it('US1/AC1: no muta la entrada', () => {
    const input = Object.freeze({ ...VALID_REGISTRATION, email: ' A@Example.test ' });
    expect(() => createCustomerAccount(input)).not.toThrow();
    expect(input.email).toBe(' A@Example.test ');
  });
});
