import { useState } from 'react';
import type { Authenticate } from '@/application/authenticate';
import type { RegisterUser } from '@/application/registerUser';
import { LoginForm } from '@/ui/features/login/LoginForm';
import { RegisterScreen } from '@/ui/features/register/RegisterScreen';
import { AuthScreen } from '@/ui/layout/AuthScreen/AuthScreen';
import { navigate } from '@/ui/routing/navigate';
import { useRoute } from '@/ui/routing/useRoute';

type AppProps = {
  authenticate: Authenticate;
  registerUser: RegisterUser;
};

export function App({ authenticate, registerUser }: AppProps) {
  const route = useRoute();
  // El aviso vive solo en memoria: no sobrevive a recargas ni a otra navegación (FR-012).
  const [registrationNotice, setRegistrationNotice] = useState(false);
  const [previousRoute, setPreviousRoute] = useState(route);

  if (route !== previousRoute) {
    setPreviousRoute(route);
    if (route !== '/login') setRegistrationNotice(false);
  }
  const handleRegistered = () => {
    navigate('/login');
    setRegistrationNotice(true);
  };

  if (route === '/registro') {
    return <RegisterScreen registerUser={registerUser} onRegistered={handleRegistered} />;
  }

  return (
    <AuthScreen
      title={
        <>
          Tu dinero,
          <br />
          sin fronteras.
        </>
      }
      subtitle="Envía, recibe y paga en segundos. Una billetera pensada para tu día a día."
    >
      <LoginForm authenticate={authenticate} successNotice={registrationNotice} />
    </AuthScreen>
  );
}
