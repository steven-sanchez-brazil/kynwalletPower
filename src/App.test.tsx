import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { createAuthStub } from '@/test/authStub';
import { TEST_ACCOUNT } from '@/test/fixtures';
import { App } from './App';

describe('App · registro exitoso (US1)', () => {
  it('returns to login with a success message and clears password fields', async () => {
    const user = userEvent.setup();
    const register = vi.fn().mockResolvedValue({ kind: 'created' });
    window.history.replaceState({}, '', '/register');

    render(<App authenticate={createAuthStub().authenticate} register={register} />);

    await user.type(screen.getByLabelText('Nombre completo'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ada@example.test');
    await user.type(screen.getByLabelText('Contraseña'), 'password1');
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'password1');
    await user.click(screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }));
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByRole('heading', { name: 'Bienvenido de nuevo' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/cuenta.*creada/i);
    expect(screen.queryByDisplayValue('password1')).not.toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
    expect(register).toHaveBeenCalledOnce();
  });
});

describe('App · accesibilidad de la pantalla completa (FR-015, SC-005)', () => {
  const register = async () => ({ kind: 'invalid' as const, errors: {} });

  it('vista de login sin violaciones', async () => {
    const { container } = render(
      <App authenticate={createAuthStub().authenticate} register={register} />,
    );
    await expectNoA11yViolations(container);
  });

  it('vista de login con errores visibles sin violaciones', async () => {
    const { container } = render(
      <App authenticate={createAuthStub().authenticate} register={register} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await userEvent.click(screen.getByRole('button', { name: 'Google' }));
    await expectNoA11yViolations(container);
  });

  it('vista de bienvenida sin violaciones', async () => {
    const { container } = render(
      <App authenticate={createAuthStub().authenticate} register={register} />,
    );
    await userEvent.type(screen.getByLabelText('Correo electrónico'), TEST_ACCOUNT.email);
    await userEvent.type(screen.getByLabelText('Contraseña'), TEST_ACCOUNT.password);
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await screen.findByRole('heading', { name: /Bienvenido,/ });
    await expectNoA11yViolations(container);
  });
});

describe('App · navegación entre registro e inicio de sesión (US4)', () => {
  const register = async () => ({ kind: 'invalid' as const, errors: {} });

  it('navigates from login to registration and back using the screen actions', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/login');
    render(<App authenticate={createAuthStub().authenticate} register={register} />);

    await user.click(screen.getByRole('button', { name: 'Regístrate' }));
    expect(await screen.findByRole('heading', { name: 'Crea tu cuenta' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/register');

    await user.click(screen.getByRole('button', { name: /Inicia sesión/i }));
    expect(await screen.findByRole('heading', { name: 'Bienvenido de nuevo' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });

  it('updates the visible screen when browser history emits popstate', async () => {
    window.history.replaceState({}, '', '/login');
    render(<App authenticate={createAuthStub().authenticate} register={register} />);

    await act(async () => {
      window.history.pushState({}, '', '/register');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(await screen.findByRole('heading', { name: 'Crea tu cuenta' })).toBeInTheDocument();

    await act(async () => {
      window.history.pushState({}, '', '/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(await screen.findByRole('heading', { name: 'Bienvenido de nuevo' })).toBeInTheDocument();
  });
});
