import { useEffect, useRef } from 'react';
import { Button } from '../Button/Button';
import styles from './ResultView.module.css';

type ResultViewProps = {
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
};

/** Vista de resultado: el título recibe el foco al aparecer para anunciarlo (FR-009, FR-011). */
export function ResultView({ title, message, actionLabel, onAction }: ResultViewProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className={styles.result}>
      <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
        {title}
      </h1>
      <p className={styles.message}>{message}</p>
      <Button onClick={onAction}>{actionLabel}</Button>
    </section>
  );
}
