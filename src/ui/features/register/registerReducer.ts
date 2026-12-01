import {
  validateRegistration,
  type RegistrationErrors,
  type RegistrationInput,
  type RegistrationResult,
} from '@/domain/registration';

export type Field = 'fullName' | 'email' | 'password' | 'confirmPassword';
export type TouchedField = Field | 'acceptedTerms';

/** Orden del formulario: también es el del foco al enviar con errores (FR-009). */
const TOUCHABLE: readonly TouchedField[] = [
  'fullName',
  'email',
  'password',
  'confirmPassword',
  'acceptedTerms',
];

export type RegisterState = {
  status: 'editing' | 'submitting' | 'submitError' | 'registered';
  values: Record<Field, string>;
  acceptedTerms: boolean;
  touched: Record<TouchedField, boolean>;
  fieldErrors: RegistrationErrors;
  submitError: 'email-taken' | 'unavailable' | null;
  registeredName: string | null;
  notice: string | null;
};

export type RegisterAction =
  | { type: 'change'; field: Field; value: string }
  | { type: 'blur'; field: TouchedField }
  | { type: 'toggleTerms'; checked: boolean }
  | { type: 'showNotice'; message: string }
  | { type: 'submit' }
  | { type: 'result'; result: RegistrationResult };

export const initialRegisterState: RegisterState = {
  status: 'editing',
  values: { fullName: '', email: '', password: '', confirmPassword: '' },
  acceptedTerms: false,
  touched: {
    fullName: false,
    email: false,
    password: false,
    confirmPassword: false,
    acceptedTerms: false,
  },
  fieldErrors: {},
  submitError: null,
  registeredName: null,
  notice: null,
};

export function toRegistrationInput(
  state: Pick<RegisterState, 'values' | 'acceptedTerms'>,
): RegistrationInput {
  return { ...state.values, acceptedTerms: state.acceptedTerms };
}

/** Errores visibles: solo los de campos ya tocados (FR-008). La confirmación se reevalúa siempre. */
function visibleErrors(
  state: Pick<RegisterState, 'values' | 'acceptedTerms'>,
  touched: RegisterState['touched'],
): RegistrationErrors {
  const errors = validateRegistration(toRegistrationInput(state));
  const visible: RegistrationErrors = {};
  for (const field of TOUCHABLE) {
    const error = errors[field];
    if (touched[field] && error) visible[field] = error;
  }
  return visible;
}

/** Editar el formulario tras un error de envío lo devuelve a `editing` y oculta el mensaje. */
function afterEdit(status: RegisterState['status']): RegisterState['status'] {
  return status === 'submitError' ? 'editing' : status;
}

/** Máquina de estados del formulario de registro (data-model.md, RegisterFormState). */
export function registerReducer(state: RegisterState, action: RegisterAction): RegisterState {
  switch (action.type) {
    case 'change': {
      const values = { ...state.values, [action.field]: action.value };
      return {
        ...state,
        status: afterEdit(state.status),
        submitError: null,
        values,
        fieldErrors: visibleErrors({ values, acceptedTerms: state.acceptedTerms }, state.touched),
      };
    }

    case 'blur': {
      const touched = { ...state.touched, [action.field]: true };
      return { ...state, touched, fieldErrors: visibleErrors(state, touched) };
    }

    case 'toggleTerms': {
      const touched = { ...state.touched, acceptedTerms: true };
      const next = {
        ...state,
        status: afterEdit(state.status),
        submitError: null,
        acceptedTerms: action.checked,
        touched,
      };
      return { ...next, fieldErrors: visibleErrors(next, touched) };
    }

    case 'showNotice':
      // FR-017: avisos de funciones fuera del alcance; no alteran los datos del formulario.
      return { ...state, notice: action.message };

    case 'submit': {
      if (state.status === 'submitting') return state;
      const touched = {
        fullName: true,
        email: true,
        password: true,
        confirmPassword: true,
        acceptedTerms: true,
      };
      const fieldErrors = visibleErrors(state, touched);
      // FR-009: no se registra mientras existan errores de validación.
      const status = Object.keys(fieldErrors).length > 0 ? 'editing' : 'submitting';
      return { ...state, status, touched, fieldErrors, submitError: null, notice: null };
    }

    case 'result':
      if (action.result.kind === 'success') {
        return { ...state, status: 'registered', registeredName: action.result.displayName };
      }
      // FR-013, FR-023: se conservan nombre, correo y casilla; las contraseñas se vacían y no
      // muestran error hasta que el usuario las vuelva a tocar.
      return {
        ...state,
        status: 'submitError',
        submitError: action.result.kind,
        values: { ...state.values, password: '', confirmPassword: '' },
        touched: { ...state.touched, password: false, confirmPassword: false },
        fieldErrors: {},
      };
  }
}
