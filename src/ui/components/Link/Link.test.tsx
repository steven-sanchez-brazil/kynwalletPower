import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link } from './Link';

describe('Link (contracts/ui-register.md § Rutas)', () => {
  beforeEach(() => window.history.replaceState(null, '', '/login'));

  it('US3/AC3: renderiza un enlace con href y es alcanzable con Tab', async () => {
    render(<Link href="/registro">Regístrate</Link>);

    await userEvent.tab();

    const link = screen.getByRole('link', { name: 'Regístrate' });
    expect(link).toHaveAttribute('href', '/registro');
    expect(link).toHaveFocus();
  });

  it('US3/AC2: el clic simple navega sin recargar y llama onNavigate', async () => {
    const onNavigate = vi.fn();
    render(
      <Link href="/registro" onNavigate={onNavigate}>
        Regístrate
      </Link>,
    );

    await userEvent.click(screen.getByRole('link', { name: 'Regístrate' }));

    expect(window.location.pathname).toBe('/registro');
    expect(onNavigate).toHaveBeenCalledOnce();
  });

  it('US3/AC3: se activa con Enter desde el teclado', async () => {
    render(<Link href="/registro">Regístrate</Link>);

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');

    expect(window.location.pathname).toBe('/registro');
  });

  it.each([
    ['Ctrl', '{Control>}'],
    ['Meta', '{Meta>}'],
    ['Shift', '{Shift>}'],
    ['Alt', '{Alt>}'],
  ])('con %s pulsada no se intercepta (abrir en pestaña nueva)', async (_label, modifier) => {
    let intercepted = true;
    const probe = (event: MouseEvent) => {
      intercepted = event.defaultPrevented;
      event.preventDefault(); // evita la navegación real de jsdom
    };
    document.addEventListener('click', probe);
    const user = userEvent.setup();
    render(<Link href="/registro">Regístrate</Link>);

    await user.keyboard(modifier);
    await user.click(screen.getByRole('link', { name: 'Regístrate' }));
    await user.keyboard(modifier.replace('>', '/'));

    document.removeEventListener('click', probe);
    expect(intercepted).toBe(false);
    expect(window.location.pathname).toBe('/login');
  });
});
