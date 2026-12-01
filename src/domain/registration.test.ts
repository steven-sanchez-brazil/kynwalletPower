import { MESSAGES } from './messages';
import { normalizeName, validateRegistration, type RegistrationInput } from './registration';

const valid: RegistrationInput = {
  fullName: 'Ana Ruiz',
  email: 'ana.ruiz@example.test',
  password: 'secreto-123',
  confirmPassword: 'secreto-123',
  acceptedTerms: true,
};

describe('normalizeName (research R3)', () => {
  it('US1-1: recorta los espacios periféricos', () => {
    expect(normalizeName('  Ana Ruiz ')).toBe('Ana Ruiz');
  });

  it('colapsa los espacios internos repetidos', () => {
    expect(normalizeName('Ana   \t Ruiz')).toBe('Ana Ruiz');
  });
});

describe('validateRegistration · datos válidos', () => {
  it('FR-003: datos válidos → {}', () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  it('FR-003: el nombre se valida normalizado (espacios periféricos e internos)', () => {
    expect(validateRegistration({ ...valid, fullName: '  Ana   Ruiz ' })).toEqual({});
  });
});

describe('validateRegistration · nombre (RegistrationInput.fullName)', () => {
  it.each(['', '   '])('FR-003: nombre vacío tras normalizar (%j) → NAME_REQUIRED', (fullName) => {
    expect(validateRegistration({ ...valid, fullName }).fullName).toBe(MESSAGES.NAME_REQUIRED);
  });

  it('US2-2: un solo carácter → NAME_TOO_SHORT', () => {
    expect(validateRegistration({ ...valid, fullName: 'A' }).fullName).toBe(
      MESSAGES.NAME_TOO_SHORT,
    );
  });

  it('FR-003: 2 caracteres es válido', () => {
    expect(validateRegistration({ ...valid, fullName: 'Al' })).toEqual({});
  });

  it('FR-003: 80 caracteres es válido y 81 → NAME_TOO_LONG', () => {
    expect(validateRegistration({ ...valid, fullName: 'a'.repeat(80) })).toEqual({});
    expect(validateRegistration({ ...valid, fullName: 'a'.repeat(81) }).fullName).toBe(
      MESSAGES.NAME_TOO_LONG,
    );
  });

  it.each(['Ana1', '<b>x</b>', 'Ana_Ruiz', 'Ana@Ruiz', '-Ana', '.Ana', '12'])(
    'US2-2: caracteres no permitidos (%s) → NAME_INVALID',
    (fullName) => {
      expect(validateRegistration({ ...valid, fullName }).fullName).toBe(MESSAGES.NAME_INVALID);
    },
  );

  it.each(["María-José O'Brien", 'Ñandú', 'D’Angelo', 'Dr. Who', 'Анна Иванова', '李小龙'])(
    'FR-003: acepta letras, acentos, apóstrofes, guiones y puntos (%s)',
    (fullName) => {
      expect(validateRegistration({ ...valid, fullName })).toEqual({});
    },
  );
});

describe('validateRegistration · correo y contraseña (mismas reglas del login)', () => {
  it('FR-004: correo vacío → EMAIL_REQUIRED', () => {
    expect(validateRegistration({ ...valid, email: '  ' }).email).toBe(MESSAGES.EMAIL_REQUIRED);
  });

  it.each(['usuario@', 'usuario.com', 'a b@c.com'])(
    'FR-004: correo sin formato válido (%s) → EMAIL_INVALID',
    (email) => {
      expect(validateRegistration({ ...valid, email }).email).toBe(MESSAGES.EMAIL_INVALID);
    },
  );

  it('FR-004: acepta el correo con mayúsculas y espacios periféricos', () => {
    expect(validateRegistration({ ...valid, email: '  Ana.Ruiz@Example.TEST ' })).toEqual({});
  });

  it('FR-005: contraseña vacía → PASSWORD_REQUIRED', () => {
    const errors = validateRegistration({ ...valid, password: '', confirmPassword: '' });
    expect(errors.password).toBe(MESSAGES.PASSWORD_REQUIRED);
  });

  it('US2-4: 7 caracteres → PASSWORD_TOO_SHORT y 129 → PASSWORD_TOO_LONG', () => {
    const short = 'a'.repeat(7);
    const long = 'a'.repeat(129);
    expect(
      validateRegistration({ ...valid, password: short, confirmPassword: short }).password,
    ).toBe(MESSAGES.PASSWORD_TOO_SHORT);
    expect(validateRegistration({ ...valid, password: long, confirmPassword: long }).password).toBe(
      MESSAGES.PASSWORD_TOO_LONG,
    );
  });

  it('FR-005: la contraseña no se recorta (8 espacios son válidos)', () => {
    const spaces = ' '.repeat(8);
    expect(validateRegistration({ ...valid, password: spaces, confirmPassword: spaces })).toEqual(
      {},
    );
  });
});

describe('validateRegistration · confirmación (RegistrationInput.confirmPassword)', () => {
  it('FR-006: confirmación vacía → CONFIRM_REQUIRED', () => {
    expect(validateRegistration({ ...valid, confirmPassword: '' }).confirmPassword).toBe(
      MESSAGES.CONFIRM_REQUIRED,
    );
  });

  it.each(['secreto-124', ' secreto-123', 'SECRETO-123', 'secreto-123 '])(
    'US2-5: confirmación distinta (%j) → CONFIRM_MISMATCH',
    (confirmPassword) => {
      expect(validateRegistration({ ...valid, confirmPassword }).confirmPassword).toBe(
        MESSAGES.CONFIRM_MISMATCH,
      );
    },
  );

  it('FR-006: contraseña vacía y confirmación escrita → CONFIRM_MISMATCH', () => {
    const errors = validateRegistration({ ...valid, password: '', confirmPassword: 'x' });
    expect(errors.confirmPassword).toBe(MESSAGES.CONFIRM_MISMATCH);
  });
});

describe('validateRegistration · términos (RegistrationInput.acceptedTerms)', () => {
  it('FR-007: sin marcar → TERMS_REQUIRED', () => {
    expect(validateRegistration({ ...valid, acceptedTerms: false }).acceptedTerms).toBe(
      MESSAGES.TERMS_REQUIRED,
    );
  });
});

describe('validateRegistration · orden de los errores (FR-009)', () => {
  it('US2-1: todo vacío → un error por campo en el orden del formulario', () => {
    const errors = validateRegistration({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    });
    expect(Object.keys(errors)).toEqual([
      'fullName',
      'email',
      'password',
      'confirmPassword',
      'acceptedTerms',
    ]);
  });
});
