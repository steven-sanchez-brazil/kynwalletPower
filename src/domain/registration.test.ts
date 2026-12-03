import type { RegistrationInput } from './registration';
import { validateRegistration } from './registration';

const VALID_INPUT: RegistrationInput = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.test',
  password: 'password1',
  confirmPassword: 'password1',
  acceptedTerms: true,
};

describe('validateRegistration', () => {
  it('accepts a valid registration', () => {
    expect(validateRegistration(VALID_INPUT)).toEqual({});
  });

  it.each(['', '   '])('requires a full name for %j', (fullName) => {
    expect(validateRegistration({ ...VALID_INPUT, fullName }).fullName).toBeTruthy();
  });

  it.each(['Ada', 'Ada'.padEnd(81, ' ') + 'Lovelace'])(
    'rejects a name without two parts or beyond the supported length',
    (fullName) => {
      expect(validateRegistration({ ...VALID_INPUT, fullName }).fullName).toBeTruthy();
    },
  );

  it('trims the full name and accepts multiple whitespace between name parts', () => {
    expect(
      validateRegistration({ ...VALID_INPUT, fullName: '  Ada   Lovelace  ' }).fullName,
    ).toBeUndefined();
  });

  it.each(['', 'not-an-email', `${'a'.repeat(250)}@example.test`])(
    'rejects an empty, malformed, or overlong email',
    (email) => {
      expect(validateRegistration({ ...VALID_INPUT, email }).email).toBeTruthy();
    },
  );

  it('normalizes surrounding spaces and case when validating an email', () => {
    expect(
      validateRegistration({ ...VALID_INPUT, email: ' ADA@EXAMPLE.TEST ' }).email,
    ).toBeUndefined();
  });

  it.each(['', 'short7', 'x'.repeat(129)])(
    'rejects a password outside the supported range',
    (password) => {
      expect(
        validateRegistration({ ...VALID_INPUT, password, confirmPassword: password }).password,
      ).toBeTruthy();
    },
  );

  it('accepts password boundary lengths and preserves internal spaces', () => {
    expect(
      validateRegistration({ ...VALID_INPUT, password: '12345678', confirmPassword: '12345678' })
        .password,
    ).toBeUndefined();
    const maxPassword = 'x'.repeat(128);
    expect(
      validateRegistration({ ...VALID_INPUT, password: maxPassword, confirmPassword: maxPassword })
        .password,
    ).toBeUndefined();
    expect(
      validateRegistration({
        ...VALID_INPUT,
        password: ' pass 123 ',
        confirmPassword: ' pass 123 ',
      }).password,
    ).toBeUndefined();
  });

  it('requires an exact password confirmation', () => {
    expect(
      validateRegistration({ ...VALID_INPUT, confirmPassword: '' }).confirmPassword,
    ).toBeTruthy();
    expect(
      validateRegistration({ ...VALID_INPUT, confirmPassword: 'different1' }).confirmPassword,
    ).toBeTruthy();
  });

  it('requires terms acceptance', () => {
    expect(
      validateRegistration({ ...VALID_INPUT, acceptedTerms: false }).acceptedTerms,
    ).toBeTruthy();
  });
});
