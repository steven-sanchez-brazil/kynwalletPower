import { useRef, useState, type FormEvent } from 'react';
import type { Register } from '@/application/register';
import {
  validateRegistration,
  type RegistrationErrors,
  type RegistrationInput,
} from '@/domain/registration';
import { MESSAGES } from '@/domain/messages';
import { Alert } from '@/ui/components/Alert/Alert';
import { Button } from '@/ui/components/Button/Button';
import { Checkbox } from '@/ui/components/Checkbox/Checkbox';
import { Divider } from '@/ui/components/Divider/Divider';
import { PasswordField } from '@/ui/components/PasswordField/PasswordField';
import { SocialButton } from '@/ui/components/SocialButton/SocialButton';
import { TextField } from '@/ui/components/TextField/TextField';
import styles from './RegistrationForm.module.css';

type RegistrationFormProps = {
  register: Register;
  onRegistered: () => void;
  onLogin: () => void;
};

const INITIAL_VALUES: RegistrationInput = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  acceptedTerms: false,
};

export function RegistrationForm({ register, onRegistered, onLogin }: RegistrationFormProps) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<RegistrationErrors>({});
  const [formError, setFormError] = useState('');
  const [socialNotice, setSocialNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const acceptedTermsRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    setFormError('');
    const errors = validateRegistration(values);
    setFieldErrors(errors);
    const firstInvalidField = (
      ['fullName', 'email', 'password', 'confirmPassword', 'acceptedTerms'] as const
    ).find((field) => errors[field]);
    if (firstInvalidField) {
      const fieldRefs = {
        fullName: fullNameRef,
        email: emailRef,
        password: passwordRef,
        confirmPassword: confirmPasswordRef,
        acceptedTerms: acceptedTermsRef,
      };
      fieldRefs[firstInvalidField].current?.focus();
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const result = await register(values);
      if (result.kind === 'created') {
        onRegistered();
      } else if (result.kind === 'email-already-registered') {
        setFieldErrors((current) => ({
          ...current,
          email: MESSAGES.EMAIL_ALREADY_REGISTERED,
        }));
      } else if (result.kind === 'unavailable') {
        setFormError(MESSAGES.REGISTRATION_UNAVAILABLE);
      } else {
        setFieldErrors(result.errors);
      }
    } catch {
      setFormError(MESSAGES.REGISTRATION_FAILURE);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const updateValue = <K extends keyof RegistrationInput>(key: K, value: RegistrationInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validateField = (field: keyof RegistrationInput) => {
    const errors = validateRegistration(values);
    setFieldErrors((current) => ({ ...current, [field]: errors[field] }));
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Crea tu cuenta</h1>
        <p className={styles.subtitle}>Completa tus datos para comenzar</p>
      </div>

      <TextField
        label="Nombre completo"
        ref={fullNameRef}
        name="fullName"
        autoComplete="name"
        maxLength={80}
        placeholder="Tu nombre y apellido"
        value={values.fullName}
        error={fieldErrors.fullName}
        onChange={(event) => updateValue('fullName', event.target.value)}
        onBlur={() => validateField('fullName')}
      />

      <TextField
        label="Correo electrónico"
        ref={emailRef}
        type="email"
        name="email"
        autoComplete="email"
        maxLength={254}
        placeholder="tucorreo@ejemplo.com"
        value={values.email}
        error={fieldErrors.email}
        onChange={(event) => updateValue('email', event.target.value)}
        onBlur={() => validateField('email')}
      />

      <PasswordField
        label="Contraseña"
        ref={passwordRef}
        name="password"
        autoComplete="new-password"
        maxLength={128}
        placeholder="Mínimo 8 caracteres"
        value={values.password}
        error={fieldErrors.password}
        onChange={(event) => updateValue('password', event.target.value)}
        onBlur={() => validateField('password')}
      />

      <PasswordField
        label="Confirmar contraseña"
        ref={confirmPasswordRef}
        name="confirmPassword"
        autoComplete="new-password"
        maxLength={128}
        placeholder="Repite tu contraseña"
        value={values.confirmPassword}
        error={fieldErrors.confirmPassword}
        onChange={(event) => updateValue('confirmPassword', event.target.value)}
        onBlur={() => validateField('confirmPassword')}
      />

      <Checkbox
        label="Acepto los términos y condiciones"
        ref={acceptedTermsRef}
        checked={values.acceptedTerms}
        error={fieldErrors.acceptedTerms}
        onChange={(checked) => updateValue('acceptedTerms', checked)}
        onBlur={() => validateField('acceptedTerms')}
      />

      {formError && <Alert tone="error">{formError}</Alert>}

      <Button type="submit" loading={submitting} loadingLabel="Creando cuenta…">
        Crear cuenta
      </Button>

      <Divider>o continúa con</Divider>

      <div className={styles.social}>
        <SocialButton provider="Google" onClick={() => setSocialNotice(MESSAGES.COMING_SOON)} />
        <SocialButton provider="Apple" onClick={() => setSocialNotice(MESSAGES.COMING_SOON)} />
      </div>

      {socialNotice && <Alert tone="info">{socialNotice}</Alert>}

      <p className={styles.footer}>
        ¿Ya tienes cuenta?
        <Button variant="link" onClick={onLogin}>
          Inicia sesión
        </Button>
      </p>
    </form>
  );
}
