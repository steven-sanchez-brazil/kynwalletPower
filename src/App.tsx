import { useState } from 'react';
import type { Authenticate } from '@/application/authenticate';
import type { Register } from '@/application/register';
import { LoginForm } from '@/ui/features/login/LoginForm';
import { RegisterForm } from '@/ui/features/register/RegisterForm';
import { AuthScreen } from '@/ui/layout/AuthScreen/AuthScreen';

type AppView = 'login' | 'register';

type AppProps = {
  authenticate: Authenticate;
  register: Register;
};

/** Titular y texto de apoyo del panel de marca de cada pantalla (Figma 01 y 04). */
const BRAND = {
  login: {
    title: (
      <>
        Tu dinero,
        <br />
        sin fronteras.
      </>
    ),
    subtitle: 'Envía, recibe y paga en segundos. Una billetera pensada para tu día a día.',
  },
  register: {
    title: (
      <>
        Comienza tu
        <br />
        camino financiero.
      </>
    ),
    subtitle:
      'Crea tu cuenta en minutos y empieza a enviar, recibir y administrar tu dinero desde cualquier lugar.',
  },
};

/**
 * Navegación por estado, sin router: la app siempre arranca en el login y Registro no tiene
 * dirección propia (FR-016, research R1). Al cambiar de vista el formulario anterior se desmonta,
 * así que no se conservan los datos escritos.
 */
export function App({ authenticate, register }: AppProps) {
  const [view, setView] = useState<AppView>('login');
  const [navigated, setNavigated] = useState(false);

  const goTo = (next: AppView) => {
    setNavigated(true);
    setView(next);
  };

  return (
    <AuthScreen brand={BRAND[view]}>
      {view === 'login' ? (
        <LoginForm
          authenticate={authenticate}
          onGoToRegister={() => goTo('register')}
          focusHeadingOnMount={navigated}
        />
      ) : (
        <RegisterForm register={register} onGoToLogin={() => goTo('login')} />
      )}
    </AuthScreen>
  );
}
