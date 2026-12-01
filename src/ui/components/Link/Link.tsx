import type { MouseEvent, ReactNode } from 'react';
import { navigate } from '@/ui/routing/navigate';
import type { Route } from '@/ui/routing/routes';
import styles from './Link.module.css';

type LinkProps = {
  href: Route;
  children: ReactNode;
  onNavigate?: () => void;
};

const hasModifier = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

/** Enlace de navegación interna: respeta abrir en pestaña nueva y no recarga la página. */
export function Link({ href, children, onNavigate }: LinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || hasModifier(event)) return;
    event.preventDefault();
    navigate(href);
    onNavigate?.();
  };

  return (
    <a href={href} className={styles.link} onClick={handleClick}>
      {children}
    </a>
  );
}
