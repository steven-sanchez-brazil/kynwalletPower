import { useRef, type FormEvent } from 'react';
import { MESSAGES } from '@/domain/messages';
import { Alert } from '@/ui/components/Alert/Alert';
import { Button } from '@/ui/components/Button/Button';
import { Checkbox } from '@/ui/components/Checkbox/Checkbox';
import { Divider } from '@/ui/components/Divider/Divider';
import { PasswordField } from '@/ui/components/PasswordField/PasswordField';
import { SocialButton } from '@/ui/components/SocialButton/SocialButton';
import { TextField } from '@/ui/components/TextField/TextField';
import styles from './RegistrationForm.module.css';
import { useRegistrationForm } from './useRegistrationForm';

export function RegistrationForm() {
  const { state, change, blur, submit, finishSuccess, failSubmission, showNotice } =
    useRegistrationForm();
  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmationRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = submit();
    if (errors === null) return;
    if (Object.keys(errors).length > 0) {
      if (errors.fullName) fullNameRef.current?.focus();
      else if (errors.email) emailRef.current?.focus();
      else if (errors.password) passwordRef.current?.focus();
      else if (errors.confirmation) confirmationRef.current?.focus();
      return;
    }

    try {
      finishSuccess();
      window.history.pushState({ registrationSuccess: true }, '', '/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch {
      failSubmission();
      showNotice(MESSAGES.REGISTRATION_UNAVAILABLE);
    }
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Crea tu cuenta</h1>
        <p className={styles.subtitle}>Comparte tus datos para comenzar</p>
      </div>

      <TextField
        ref={fullNameRef}
        label="Nombre completo"
        name="fullName"
        autoComplete="name"
        placeholder="Ej: Diego Martinez"
        value={state.values.fullName}
        error={state.fieldErrors.fullName}
        onChange={(event) => change('fullName', event.target.value)}
        onBlur={() => blur('fullName')}
      />

      <TextField
        ref={emailRef}
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="tucorreo@ejemplo.com"
        value={state.values.email}
        error={state.fieldErrors.email}
        onChange={(event) => change('email', event.target.value)}
        onBlur={() => blur('email')}
      />

      <PasswordField
        ref={passwordRef}
        label="Contraseña"
        name="password"
        autoComplete="new-password"
        placeholder="••••••••"
        value={state.values.password}
        error={state.fieldErrors.password}
        onChange={(event) => change('password', event.target.value)}
        onBlur={() => blur('password')}
      />

      <PasswordField
        ref={confirmationRef}
        label="Confirmación de contraseña"
        name="confirmation"
        autoComplete="new-password"
        placeholder="••••••••"
        value={state.values.confirmation}
        error={state.fieldErrors.confirmation}
        onChange={(event) => change('confirmation', event.target.value)}
        onBlur={() => blur('confirmation')}
      />

      <Checkbox
        label="Acepto los términos y condiciones"
        checked={state.values.termsAccepted}
        error={state.fieldErrors.termsAccepted}
        onChange={(checked) => change('termsAccepted', checked)}
      />

      <Button type="submit" loading={state.status === 'submitting'} loadingLabel="Creando cuenta…">
        Crear cuenta
      </Button>

      <Divider>o ingresa con</Divider>

      <div className={styles.social}>
        <SocialButton provider="Google" onClick={() => showNotice(MESSAGES.COMING_SOON)} />
        <SocialButton provider="Apple" onClick={() => showNotice(MESSAGES.COMING_SOON)} />
      </div>

      {state.notice && (
        <Alert tone={state.notice === MESSAGES.REGISTRATION_UNAVAILABLE ? 'error' : 'info'}>
          {state.notice}
        </Alert>
      )}

      <p className={styles.footer}>
        ¿Ya tienes cuenta?
        <Button
          variant="link"
          aria-label="¿Ya tienes cuenta? Inicia sesión"
          onClick={() => {
            window.history.pushState({}, '', '/login');
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
        >
          Inicia sesión
        </Button>
      </p>
    </form>
  );
}
