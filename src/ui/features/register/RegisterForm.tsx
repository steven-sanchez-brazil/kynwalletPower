import { useRef, type FormEvent } from 'react';
import type { RegisterUser } from '@/application/registerUser';
import { REGISTRATION_FIELD_ORDER, type RegistrationField } from '@/domain/registration';
import { MESSAGES } from '@/domain/messages';
import { Alert } from '@/ui/components/Alert/Alert';
import { Button } from '@/ui/components/Button/Button';
import { Checkbox } from '@/ui/components/Checkbox/Checkbox';
import { Divider } from '@/ui/components/Divider/Divider';
import { Link } from '@/ui/components/Link/Link';
import { PasswordField } from '@/ui/components/PasswordField/PasswordField';
import { SocialButton } from '@/ui/components/SocialButton/SocialButton';
import { TextField } from '@/ui/components/TextField/TextField';
import { useRegisterForm } from './useRegisterForm';
import styles from '@/ui/styles/authForm.module.css';

type RegisterFormProps = {
  registerUser: RegisterUser;
  onRegistered: () => void;
};

export function RegisterForm({ registerUser, onRegistered }: RegisterFormProps) {
  const { state, change, toggleTerms, blur, submit, showNotice } = useRegisterForm(
    registerUser,
    onRegistered,
  );
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const termsRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = submit();
    // FR-009: el foco va al primer campo con error, en el orden del formulario.
    const inputs: Record<RegistrationField, HTMLInputElement | null> = {
      fullName: nameRef.current,
      email: emailRef.current,
      password: passwordRef.current,
      confirmPassword: confirmRef.current,
      acceptedTerms: termsRef.current,
    };
    const first = REGISTRATION_FIELD_ORDER.find((field) => errors[field]);
    if (first) inputs[first]?.focus();
  };

  // FR-016: Google, Apple y los términos no están disponibles todavía.
  const comingSoon = () => showNotice(MESSAGES.COMING_SOON);

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Crea tu cuenta</h1>
        <p className={styles.subtitle}>Completa tus datos para comenzar</p>
      </div>

      <TextField
        label="Nombre completo"
        ref={nameRef}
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

      <Checkbox
        ref={termsRef}
        label={
          <>
            Acepto los{' '}
            <Button variant="link" onClick={comingSoon}>
              términos y condiciones
            </Button>
          </>
        }
        checked={state.values.acceptedTerms}
        error={state.fieldErrors.acceptedTerms}
        onChange={toggleTerms}
      />

      {state.formError && (
        <Alert tone="error">
          {state.formError === 'rejected'
            ? MESSAGES.REGISTER_REJECTED
            : MESSAGES.REGISTER_UNAVAILABLE}
        </Alert>
      )}

      <Button type="submit" loading={state.status === 'submitting'} loadingLabel="Creando cuenta…">
        Crear cuenta
      </Button>

      <Divider>o regístrate con</Divider>

      <div className={styles.social}>
        <SocialButton provider="Google" onClick={comingSoon} />
        <SocialButton provider="Apple" onClick={comingSoon} />
      </div>

      {state.notice && <Alert tone="info">{state.notice}</Alert>}

      <p className={styles.footer}>
        ¿Ya tienes cuenta?
        <Link href="/login">Inicia sesión</Link>
      </p>
    </form>
  );
}
