import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { RegistrationForm } from './RegistrationForm';

beforeEach(() => {
  window.history.replaceState({}, '', '/registro');
});

const fillValid = async () => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Nombre completo'), 'Ana Perez');
  await user.type(screen.getByLabelText('Correo electrónico'), 'ana@example.com');
  await user.type(screen.getByLabelText('Contraseña'), 'password');
  await user.type(screen.getByLabelText('Confirmación de contraseña'), 'password');
  await user.click(screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }));
  return user;
};

describe('RegistrationForm', () => {
  it('FR-002/003/004/008: muestra errores inline y no redirige al enviar vacío', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm />);
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(screen.getByLabelText('Nombre completo')).toHaveAccessibleDescription(
      /Ingresa tu nombre completo/,
    );
    expect(screen.getByLabelText('Correo electrónico')).toHaveAccessibleDescription(
      /Ingresa tu correo electrónico/,
    );
    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription(
      /Ingresa tu contraseña/,
    );
    expect(screen.getByLabelText('Confirmación de contraseña')).toBeInTheDocument();
    expect(window.location.pathname).not.toBe('/login');
  });

  it('FR-011: un envío válido navega a Login y muestra el mensaje exacto', async () => {
    render(<RegistrationForm />);
    const user = await fillValid();
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(window.location.pathname).toBe('/login');
    expect(screen.getByRole('status')).toHaveTextContent(
      '¡Registro de demostración completado correctamente! No se creó una cuenta real.',
    );
  });

  it('FR-013: Google y Apple muestran Próximamente sin navegar', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm />);
    await user.click(screen.getByRole('button', { name: 'Google' }));
    expect(screen.getByRole('status')).toHaveTextContent('Próximamente');
    await user.click(screen.getByRole('button', { name: 'Apple' }));
    expect(screen.getByRole('status')).toHaveTextContent('Próximamente');
    expect(window.location.pathname).not.toBe('/login');
  });

  it('FR-016: no presenta violaciones axe y conserva navegación por teclado', async () => {
    const { container } = render(<RegistrationForm />);
    await expectNoA11yViolations(container);
  });

  it('FR-016: permite recorrer todos los controles en orden con Tab', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm />);

    const passwordToggles = screen.getAllByRole('button', { name: 'Mostrar contraseña' });
    const expected = [
      screen.getByLabelText('Nombre completo'),
      screen.getByLabelText('Correo electrónico'),
      screen.getByLabelText('Contraseña'),
      passwordToggles[0],
      screen.getByLabelText('Confirmación de contraseña'),
      passwordToggles[1],
      screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }),
      screen.getByRole('button', { name: 'Crear cuenta' }),
      screen.getByRole('button', { name: 'Google' }),
      screen.getByRole('button', { name: 'Apple' }),
      screen.getByRole('button', { name: '¿Ya tienes cuenta? Inicia sesión' }),
    ];

    for (const element of expected) {
      await user.tab();
      expect(element).toHaveFocus();
    }
  });

  it('FR-014: el enlace de retorno conduce a Login', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm />);
    await user.click(screen.getByRole('button', { name: '¿Ya tienes cuenta? Inicia sesión' }));
    expect(window.location.pathname).toBe('/login');
  });
});
