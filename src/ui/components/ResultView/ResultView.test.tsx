import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { ResultView } from './ResultView';

const props = {
  title: '¡Cuenta creada, Ana Ruiz!',
  message: 'Ya puedes iniciar sesión con tu correo y tu contraseña.',
  actionLabel: 'Ir a iniciar sesión',
};

describe('ResultView', () => {
  it('FR-011: muestra el título como encabezado de nivel 1 y recibe el foco al montar', () => {
    render(<ResultView {...props} onAction={() => {}} />);
    const heading = screen.getByRole('heading', { level: 1, name: props.title });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute('tabindex', '-1');
  });

  it('muestra el texto de apoyo', () => {
    render(<ResultView {...props} onAction={() => {}} />);
    expect(screen.getByText(props.message)).toBeVisible();
  });

  it('US1-5: el botón con la etiqueta indicada invoca onAction', async () => {
    const onAction = vi.fn();
    render(<ResultView {...props} onAction={onAction} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ir a iniciar sesión' }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  it('FR-021: no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<ResultView {...props} onAction={() => {}} />);
    await expectNoA11yViolations(container);
  });
});
