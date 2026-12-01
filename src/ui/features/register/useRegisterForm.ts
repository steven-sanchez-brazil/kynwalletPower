import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { Register } from '@/application/register';
import { validateRegistration, type RegistrationErrors } from '@/domain/registration';
import {
  initialRegisterState,
  registerReducer,
  toRegistrationInput,
  type Field,
  type TouchedField,
} from './registerReducer';

export function useRegisterForm(register: Register) {
  const [state, dispatch] = useReducer(registerReducer, initialRegisterState);
  const inFlight = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const change = useCallback((field: Field, value: string) => {
    dispatch({ type: 'change', field, value });
  }, []);

  const blur = useCallback((field: TouchedField) => dispatch({ type: 'blur', field }), []);

  const toggleTerms = useCallback(
    (checked: boolean) => dispatch({ type: 'toggleTerms', checked }),
    [],
  );

  const showNotice = useCallback(
    (message: string) => dispatch({ type: 'showNotice', message }),
    [],
  );

  /** Valida y, si procede, registra. Devuelve los errores para que la vista gestione el foco. */
  const submit = useCallback((): RegistrationErrors => {
    if (inFlight.current) return {};
    const errors = validateRegistration(toRegistrationInput(state));
    dispatch({ type: 'submit' });
    if (Object.keys(errors).length > 0) return errors;

    inFlight.current = true;
    const { fullName, email, password } = state.values;
    void register({ fullName, email, password }).then((result) => {
      inFlight.current = false;
      if (mounted.current) dispatch({ type: 'result', result });
    });
    return {};
  }, [register, state]);

  return { state, change, blur, toggleTerms, showNotice, submit };
}
