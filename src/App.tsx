import { useEffect, useState } from 'react';
import type { Authenticate } from '@/application/authenticate';
import type { Register } from '@/application/register';
import { MESSAGES } from '@/domain/messages';
import { LoginForm } from '@/ui/features/login/LoginForm';
import { LoginScreen } from '@/ui/features/login/LoginScreen';
import { RegistrationScreen } from '@/ui/features/registration/RegistrationScreen';

type AppProps = {
  authenticate: Authenticate;
  register: Register;
};

function currentRoute(): '/login' | '/register' {
  return window.location.pathname === '/register' ? '/register' : '/login';
}

export function App({ authenticate, register }: AppProps) {
  const [route, setRoute] = useState(currentRoute);
  const [loginNotice, setLoginNotice] = useState('');

  useEffect(() => {
    const handlePopState = () => setRoute(currentRoute());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (nextRoute: '/login' | '/register') => {
    window.history.pushState({}, '', nextRoute);
    setRoute(nextRoute);
  };

  if (route === '/register') {
    return (
      <RegistrationScreen
        register={register}
        onLogin={() => navigate('/login')}
        onRegistered={() => {
          setLoginNotice(MESSAGES.REGISTRATION_SUCCESS);
          navigate('/login');
        }}
      />
    );
  }

  return (
    <LoginScreen>
      <LoginForm
        authenticate={authenticate}
        successNotice={loginNotice}
        onRegister={() => navigate('/register')}
      />
    </LoginScreen>
  );
}
