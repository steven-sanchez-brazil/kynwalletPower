import type { Register } from '@/application/register';
import { BrandPanel } from '@/ui/layout/BrandPanel/BrandPanel';
import { RegistrationForm } from './RegistrationForm';
import styles from './RegistrationScreen.module.css';

type RegistrationScreenProps = {
  register: Register;
  onRegistered: () => void;
  onLogin: () => void;
};

export function RegistrationScreen({ register, onRegistered, onLogin }: RegistrationScreenProps) {
  return (
    <div className={styles.screen}>
      <div className={styles.brandPanel}>
        <BrandPanel
          title="Comienza tu camino financiero."
          subtitle="Crea tu cuenta en minutos y empieza a gestionar tu dinero de forma sencilla."
        />
      </div>
      <main className={styles.formPanel}>
        <div className={styles.content}>
          <RegistrationForm register={register} onRegistered={onRegistered} onLogin={onLogin} />
        </div>
      </main>
    </div>
  );
}
