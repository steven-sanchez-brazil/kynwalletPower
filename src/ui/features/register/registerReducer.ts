import type { RegisterResult } from '@/application/registerUser';
import {
  validateRegistration,
  type RegistrationData,
  type RegistrationErrors,
  type RegistrationField,
} from '@/domain/registration';

export type TextField = Exclude<RegistrationField, 'acceptedTerms'>;

export type RegisterState = {
  status: 'editing' | 'submitting';
  values: RegistrationData;
  touched: Record<RegistrationField, boolean>;
  fieldErrors: RegistrationErrors;
  formError: 'rejected' | 'unavailable' | null;
  notice: string | null;
};

export type RegisterAction =
  | { type: 'change'; field: TextField; value: string }
  | { type: 'toggleTerms'; checked: boolean }
  | { type: 'blur'; field: RegistrationField }
  | { type: 'showNotice'; message: string }
  | { type: 'submit' }
  | { type: 'result'; result: RegisterResult };

const NONE_TOUCHED: Record<RegistrationField, boolean> = {
  fullName: false,
  email: false,
  password: false,
  confirmPassword: false,
  acceptedTerms: false,
};

const ALL_TOUCHED: Record<RegistrationField, boolean> = {
  fullName: true,
  email: true,
  password: true,
  confirmPassword: true,
  acceptedTerms: true,
};

export const initialRegisterState: RegisterState = {
  status: 'editing',
  values: { fullName: '', email: '', password: '', confirmPassword: '', acceptedTerms: false },
  touched: NONE_TOUCHED,
  fieldErrors: {},
  formError: null,
  notice: null,
};

/** Errores visibles: solo los de campos ya tocados (FR-008). */
function visibleErrors(
  values: RegistrationData,
  touched: Record<RegistrationField, boolean>,
): RegistrationErrors {
  const errors = validateRegistration(values);
  const visible: RegistrationErrors = {};
  for (const field of Object.keys(errors) as RegistrationField[]) {
    if (touched[field]) visible[field] = errors[field];
  }
  return visible;
}

/** Máquina de estados del formulario (data-model.md, RegisterFormState). */
export function registerReducer(state: RegisterState, action: RegisterAction): RegisterState {
  switch (action.type) {
    case 'change': {
      const values = { ...state.values, [action.field]: action.value };
      return {
        ...state,
        values,
        formError: null,
        fieldErrors: visibleErrors(values, state.touched),
      };
    }

    case 'toggleTerms': {
      const values = { ...state.values, acceptedTerms: action.checked };
      return {
        ...state,
        values,
        formError: null,
        fieldErrors: visibleErrors(values, state.touched),
      };
    }

    case 'blur': {
      const touched = { ...state.touched, [action.field]: true };
      return { ...state, touched, fieldErrors: visibleErrors(state.values, touched) };
    }

    case 'showNotice':
      return { ...state, notice: action.message };

    case 'submit': {
      if (state.status === 'submitting') return state;
      const fieldErrors = visibleErrors(state.values, ALL_TOUCHED);
      // FR-009: no se envía mientras existan errores de validación.
      const status = Object.keys(fieldErrors).length > 0 ? 'editing' : 'submitting';
      return { ...state, status, touched: ALL_TOUCHED, fieldErrors, formError: null, notice: null };
    }

    case 'result':
      switch (action.result.kind) {
        case 'success':
          return state;
        case 'invalid':
          return {
            ...state,
            status: 'editing',
            touched: ALL_TOUCHED,
            fieldErrors: action.result.errors,
          };
        case 'rejected':
        case 'unavailable':
          return { ...state, status: 'editing', formError: action.result.kind };
      }
  }
}
