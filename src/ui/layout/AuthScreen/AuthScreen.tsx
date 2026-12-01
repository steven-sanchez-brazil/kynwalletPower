import type { ReactNode } from 'react';
import { BrandPanel } from '../BrandPanel/BrandPanel';
import styles from './AuthScreen.module.css';

type AuthScreenProps = {
  /** Titular y texto de apoyo del panel de marca de la pantalla. */
  brand: { title: ReactNode; subtitle: string };
  children: ReactNode;
};

/** Estructura de dos paneles compartida por el inicio de sesión y el registro. */
export function AuthScreen({ brand, children }: AuthScreenProps) {
  return (
    <div className={styles.screen}>
      <BrandPanel title={brand.title} subtitle={brand.subtitle} />
      <main className={styles.formPanel}>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
