import { useEffect, useRef, type FormEvent } from 'react';
import type { Register } from '@/application/register';
import { MESSAGES } from '@/domain/messages';
import { Alert } from '@/ui/components/Alert/Alert';
import { Button } from '@/ui/components/Button/Button';
import { Checkbox } from '@/ui/components/Checkbox/Checkbox';
import { Divider } from '@/ui/components/Divider/Divider';
import { PasswordField } from '@/ui/components/PasswordField/PasswordField';
import { ResultView } from '@/ui/components/ResultView/ResultView';
import { SocialButton } from '@/ui/components/SocialButton/SocialButton';
import { TextField } from '@/ui/components/TextField/TextField';
import { useRegisterForm } from './useRegisterForm';
import styles from './RegisterForm.module.css';

type RegisterFormProps = {
  register: Register;
  onGoToLogin: () => void;
};

export function RegisterForm({ register, onGoToLogin }: RegisterFormProps) {
  const { state, change, blur, toggleTerms, showNotice, submit } = useRegisterForm(register);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const termsRef = useRef<HTMLInputElement>(null);

  // Siempre se llega a Registro por navegación: el foco va al título (WCAG 2.4.3).
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // US3-3: tras un correo ya registrado, el foco vuelve al campo de correo.
  useEffect(() => {
    if (state.submitError === 'email-taken') emailRef.current?.focus();
  }, [state.submitError]);

  if (state.status === 'registered' && state.registeredName) {
    return (
      <ResultView
        title={`¡Cuenta creada, ${state.registeredName}!`}
        message="Ya puedes iniciar sesión con tu correo y tu contraseña."
        actionLabel="Ir a iniciar sesión"
        onAction={onGoToLogin}
      />
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = submit();
    // FR-009: el foco va al primer campo con error, en el orden del formulario.
    if (errors.fullName) fullNameRef.current?.focus();
    else if (errors.email) emailRef.current?.focus();
    else if (errors.password) passwordRef.current?.focus();
    else if (errors.confirmPassword) confirmRef.current?.focus();
    else if (errors.acceptedTerms) termsRef.current?.focus();
  };

  // FR-017: elementos del diseño fuera del alcance de la demostración.
  const notAvailable = () => showNotice(MESSAGES.FEATURE_UNAVAILABLE);

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.heading}>
        <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
          Crea tu cuenta
        </h1>
        <p className={styles.subtitle}>Completa tus datos para comenzar</p>
      </div>

      <TextField
        label="Nombre completo"
        ref={fullNameRef}
        name="fullName"
        autoComplete="name"
        placeholder="Ej: Diego Martínez"
        value={state.values.fullName}
        error={state.fieldErrors.fullName}
        onChange={(event) => change('fullName', event.target.value)}
        onBlur={() => blur('fullName')}
      />

      <TextField
        label="Correo electrónico"
        ref={emailRef}
        type="email"
        name="email"
        autoComplete="email"
        placeholder="tucorreo@ejemplo.com"
        value={state.values.email}
        error={state.fieldErrors.email}
        onChange={(event) => change('email', event.target.value)}
        onBlur={() => blur('email')}
      />

      <PasswordField
        label="Contraseña"
        ref={passwordRef}
        name="password"
        autoComplete="new-password"
        placeholder="••••••••"
        value={state.values.password}
        error={state.fieldErrors.password}
        onChange={(event) => change('password', event.target.value)}
        onBlur={() => blur('password')}
      />

      <PasswordField
        label="Confirmar contraseña"
        ref={confirmRef}
        name="confirmPassword"
        autoComplete="new-password"
        placeholder="••••••••"
        value={state.values.confirmPassword}
        error={state.fieldErrors.confirmPassword}
        onChange={(event) => change('confirmPassword', event.target.value)}
        onBlur={() => blur('confirmPassword')}
      />

      <div className={styles.terms}>
        <Checkbox
          ref={termsRef}
          label={
            <>
              Acepto los{' '}
              <Button
                variant="link"
                onClick={(event) => {
                  // Dentro de la etiqueta: evita que el clic alterne la casilla (US6-2).
                  event.preventDefault();
                  notAvailable();
                }}
              >
                términos y condiciones
              </Button>
            </>
          }
          checked={state.acceptedTerms}
          error={state.fieldErrors.acceptedTerms}
          onChange={toggleTerms}
          onBlur={() => blur('acceptedTerms')}
        />
      </div>

      {state.submitError && (
        <Alert tone="error">
          {state.submitError === 'email-taken'
            ? MESSAGES.EMAIL_TAKEN
            : MESSAGES.REGISTER_UNAVAILABLE}
        </Alert>
      )}

      <Button
        type="submit"
        className={styles.submit}
        loading={state.status === 'submitting'}
        loadingLabel="Creando cuenta…"
      >
        Crear cuenta
      </Button>

      <div className={styles.divider}>
        <Divider>o regístrate con</Divider>
      </div>

      <div className={styles.social}>
        <SocialButton provider="Google" onClick={notAvailable} />
        <SocialButton provider="Apple" onClick={notAvailable} />
      </div>

      {state.notice && <Alert tone="info">{state.notice}</Alert>}

      <p className={styles.footer}>
        ¿Ya tienes cuenta?
        <Button variant="link" onClick={onGoToLogin}>
          Inicia sesión
        </Button>
      </p>
    </form>
  );
}
