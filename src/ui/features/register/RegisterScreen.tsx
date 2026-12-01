import type { RegisterUser } from '@/application/registerUser';
import { AuthScreen } from '@/ui/layout/AuthScreen/AuthScreen';
import { RegisterForm } from './RegisterForm';

type RegisterScreenProps = {
  registerUser: RegisterUser;
  onRegistered: () => void;
};

/** Pantalla "04 · Registro" del diseño (Figma, nodo 31:2): panel de marca + formulario. */
export function RegisterScreen({ registerUser, onRegistered }: RegisterScreenProps) {
  return (
    <AuthScreen
      title={
        <>
          Comienza tu <br />
          camino financiero.
        </>
      }
      subtitle="Crea tu cuenta en minutos y empieza a enviar, recibir y administrar tu dinero desde cualquier lugar."
    >
      <RegisterForm registerUser={registerUser} onRegistered={onRegistered} />
    </AuthScreen>
  );
}
