import type { ReactNode } from 'react';
import { BrandPanel } from '@/ui/layout/BrandPanel/BrandPanel';
import styles from './AuthScreen.module.css';

type AuthScreenProps = {
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
};

/** Layout de dos paneles (marca + formulario) compartido por inicio de sesión y registro. */
export function AuthScreen({ title, subtitle, children }: AuthScreenProps) {
  return (
    <div className={styles.screen}>
      <BrandPanel title={title} subtitle={subtitle} />
      <main className={styles.formPanel}>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
