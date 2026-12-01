import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRegisterStub } from '@/test/registerStub';
import { RegisterForm } from './RegisterForm';

function renderForm() {
  const stub = createRegisterStub();
  render(<RegisterForm registerUser={stub.registerUser} onRegistered={() => undefined} />);
  return userEvent.setup();
}

describe('RegisterForm · visibilidad de contraseñas y navegación (US5, US3)', () => {
  it('US5/AC1 US5/AC2: cada contraseña se oculta por defecto y alterna con su control', async () => {
    const user = renderForm();
    const password = screen.getByLabelText('Contraseña');
    expect(password).toHaveAttribute('type', 'password');
    const [firstToggle] = screen.getAllByRole('button', { name: 'Mostrar contraseña' });
    if (!firstToggle) throw new Error('falta el control de visibilidad');

    await user.click(firstToggle);
    expect(password).toHaveAttribute('type', 'text');
    expect(screen.getAllByRole('button', { name: /contraseña$/ })[0]).toHaveAccessibleName(
      'Ocultar contraseña',
    );

    await user.click(firstToggle);
    expect(password).toHaveAttribute('type', 'password');
  });

  it('US5/AC3: activar el control de una contraseña no cambia la otra', async () => {
    const user = renderForm();
    const [passwordToggle] = screen.getAllByRole('button', { name: 'Mostrar contraseña' });
    if (!passwordToggle) throw new Error('falta el control de visibilidad');

    await user.click(passwordToggle);

    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText('Confirmar contraseña')).toHaveAttribute('type', 'password');
  });

  it('US5/AC4: los controles de visibilidad se operan con teclado y anuncian su estado', async () => {
    const user = renderForm();
    await user.click(screen.getByLabelText('Contraseña'));

    await user.tab();
    expect(screen.getAllByRole('button', { name: 'Mostrar contraseña' })[0]).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'text');
  });

  it('US3/AC1: el pie ofrece "¿Ya tienes cuenta? Inicia sesión" como enlace a /login', () => {
    renderForm();

    expect(screen.getByText('¿Ya tienes cuenta?')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inicia sesión' })).toHaveAttribute('href', '/login');
  });

  it('US3/AC1: el divisor muestra "o regístrate con"', () => {
    renderForm();

    expect(screen.getByText('o regístrate con')).toBeInTheDocument();
  });
});
