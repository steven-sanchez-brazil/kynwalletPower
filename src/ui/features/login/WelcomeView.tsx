import { ResultView } from '@/ui/components/ResultView/ResultView';

type WelcomeViewProps = {
  name: string;
  onLogout: () => void;
};

export function WelcomeView({ name, onLogout }: WelcomeViewProps) {
  return (
    <ResultView
      title={`¡Bienvenido, ${name}!`}
      message="Iniciaste sesión correctamente en KynWallet."
      actionLabel="Cerrar sesión"
      onAction={onLogout}
    />
  );
}
