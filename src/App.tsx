import type { Authenticate } from '@/application/authenticate';
import { LoginForm } from '@/ui/features/login/LoginForm';
import { LoginScreen } from '@/ui/features/login/LoginScreen';
import { RegistrationForm } from '@/ui/features/registration/RegistrationForm';
import { RegistrationScreen } from '@/ui/features/registration/RegistrationScreen';
import { useEffect, useState } from 'react';

type AppProps = {
  authenticate: Authenticate;
};

export function App({ authenticate }: AppProps) {
  const [pathname, setPathname] = useState(window.location.pathname);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  useEffect(() => {
    const updateRoute = () => {
      const success =
        window.location.pathname === '/login' && window.history.state?.registrationSuccess === true;
      setPathname(window.location.pathname);
      setRegistrationSuccess(success);
      if (success) {
        window.history.replaceState({}, '', '/login');
      }
    };
    window.addEventListener('popstate', updateRoute);
    updateRoute();
    return () => window.removeEventListener('popstate', updateRoute);
  }, []);

  if (pathname === '/registro') {
    return (
      <RegistrationScreen>
        <RegistrationForm />
      </RegistrationScreen>
    );
  }

  return (
    <LoginScreen>
      <LoginForm authenticate={authenticate} registrationSuccess={registrationSuccess} />
    </LoginScreen>
  );
}
