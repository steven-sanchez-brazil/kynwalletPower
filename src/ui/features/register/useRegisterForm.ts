import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { RegisterUser } from '@/application/registerUser';
import { validateRegistration, type RegistrationErrors } from '@/domain/registration';
import { initialRegisterState, registerReducer, type TextField } from './registerReducer';
import type { RegistrationField } from '@/domain/registration';

export function useRegisterForm(registerUser: RegisterUser, onRegistered: () => void) {
  const [state, dispatch] = useReducer(registerReducer, initialRegisterState);
  const inFlight = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const change = useCallback(
    (field: TextField, value: string) => dispatch({ type: 'change', field, value }),
    [],
  );
  const toggleTerms = useCallback(
    (checked: boolean) => dispatch({ type: 'toggleTerms', checked }),
    [],
  );
  const showNotice = useCallback(
    (message: string) => dispatch({ type: 'showNotice', message }),
    [],
  );
  const blur = useCallback((field: RegistrationField) => dispatch({ type: 'blur', field }), []);

  /** Valida y, si procede, registra. Devuelve los errores para que la vista gestione el foco. */
  const submit = useCallback((): RegistrationErrors => {
    if (inFlight.current) return {};
    const errors = validateRegistration(state.values);
    dispatch({ type: 'submit' });
    if (Object.keys(errors).length > 0) return errors;

    inFlight.current = true;
    void registerUser(state.values)
      .catch(() => ({ kind: 'unavailable' }) as const)
      .then((result) => {
        inFlight.current = false;
        if (!mounted.current) return;
        dispatch({ type: 'result', result });
        if (result.kind === 'success') onRegistered();
      });
    return {};
  }, [registerUser, onRegistered, state.values]);

  return { state, change, toggleTerms, blur, submit, showNotice };
}
