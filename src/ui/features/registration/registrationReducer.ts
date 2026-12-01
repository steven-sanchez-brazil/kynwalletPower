import {
  validateRegistrationAttempt,
  type RegistrationAttempt,
  type RegistrationErrors,
} from '@/domain/registration';

export type RegistrationField =
  'fullName' | 'email' | 'password' | 'confirmation' | 'termsAccepted';

export type RegistrationState = {
  status: 'editing' | 'submitting';
  values: RegistrationAttempt;
  touched: Record<RegistrationField, boolean>;
  fieldErrors: RegistrationErrors;
  notice: string | null;
};

export type RegistrationAction =
  | { type: 'change'; field: RegistrationField; value: string | boolean }
  | { type: 'blur'; field: RegistrationField }
  | { type: 'submit'; errors: RegistrationErrors }
  | { type: 'notice'; message: string }
  | { type: 'clearNotice' };

export const initialRegistrationState: RegistrationState = {
  status: 'editing',
  values: {
    fullName: '',
    email: '',
    password: '',
    confirmation: '',
    termsAccepted: false,
  },
  touched: {
    fullName: false,
    email: false,
    password: false,
    confirmation: false,
    termsAccepted: false,
  },
  fieldErrors: {},
  notice: null,
};

function visibleErrors(
  values: RegistrationAttempt,
  touched: RegistrationState['touched'],
): RegistrationErrors {
  const all = validateRegistrationAttempt(values);
  const visible: RegistrationErrors = {};
  (Object.keys(touched) as RegistrationField[]).forEach((field) => {
    if (touched[field] && all[field]) visible[field] = all[field];
  });
  return visible;
}

export function registrationReducer(
  state: RegistrationState,
  action: RegistrationAction,
): RegistrationState {
  switch (action.type) {
    case 'change': {
      const values = { ...state.values, [action.field]: action.value } as RegistrationAttempt;
      return {
        ...state,
        status: 'editing',
        values,
        fieldErrors: visibleErrors(values, state.touched),
        notice: null,
      };
    }
    case 'blur': {
      const touched = { ...state.touched, [action.field]: true };
      return { ...state, touched, fieldErrors: visibleErrors(state.values, touched) };
    }
    case 'submit':
      if (state.status === 'submitting') return state;
      if (Object.keys(action.errors).length > 0) {
        const touched = {
          fullName: true,
          email: true,
          password: true,
          confirmation: true,
          termsAccepted: true,
        };
        return {
          ...state,
          status: 'editing',
          touched,
          fieldErrors: action.errors,
          notice: null,
        };
      }
      return { ...state, status: 'submitting', fieldErrors: {}, notice: null };
    case 'notice':
      return { ...state, status: 'editing', notice: action.message };
    case 'clearNotice':
      return { ...state, notice: null };
  }
}
