import { BrandPanel } from '@/ui/layout/BrandPanel/BrandPanel';
import type { ReactNode } from 'react';
import styles from './RegistrationScreen.module.css';

export function RegistrationScreen({ children }: { children: ReactNode }) {
  return (
    <div className={styles.screen}>
      <BrandPanel
        title={'Comienza tu\ncamino financiero.'}
        subtitle="Crea tu cuenta en minutos y empieza a disfrutar de recibir y administrar dinero desde cualquier lugar."
      />
      <main className={styles.formPanel}>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
