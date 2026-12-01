import { useCallback, useReducer, useRef } from 'react';
import { completeRegistration } from '@/application/completeRegistration';
import { MESSAGES } from '@/domain/messages';
import type { RegistrationErrors } from '@/domain/registration';
import {
  initialRegistrationState,
  registrationReducer,
  type RegistrationField,
} from './registrationReducer';

export function useRegistrationForm() {
  const [state, dispatch] = useReducer(registrationReducer, initialRegistrationState);
  const inFlightRef = useRef(false);

  const change = useCallback((field: RegistrationField, value: string | boolean) => {
    dispatch({ type: 'change', field, value });
  }, []);

  const blur = useCallback((field: RegistrationField) => {
    dispatch({ type: 'blur', field });
  }, []);

  const submit = useCallback((): RegistrationErrors | null => {
    if (inFlightRef.current) return null;

    const result = completeRegistration(state.values);
    if (result.status === 'invalid') {
      dispatch({ type: 'submit', errors: result.errors });
      return result.errors;
    }

    inFlightRef.current = true;
    dispatch({ type: 'submit', errors: {} });
    return {};
  }, [state.values]);

  const failSubmission = useCallback(() => {
    inFlightRef.current = false;
  }, []);

  const finishSuccess = useCallback(() => {
    dispatch({ type: 'notice', message: MESSAGES.REGISTRATION_SUCCESS });
  }, []);

  const showNotice = useCallback((message: string) => {
    dispatch({ type: 'notice', message });
  }, []);

  return { state, change, blur, submit, finishSuccess, failSubmission, showNotice };
}
