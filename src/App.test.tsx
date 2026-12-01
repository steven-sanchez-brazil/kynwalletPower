import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { createAuthStub } from '@/test/authStub';
import { TEST_ACCOUNT, VALID_REGISTRATION } from '@/test/fixtures';
import { createRegisterStub } from '@/test/registerStub';
import { App } from './App';
import { createComposition } from './composition';

const DEMO_USERS = JSON.stringify([
  { email: TEST_ACCOUNT.email, password: TEST_ACCOUNT.password, displayName: 'Steven Luna' },
]);

const goTo = (path: string) => window.history.replaceState(null, '', path);

function renderStubbed() {
  return render(
    <App
      authenticate={createAuthStub().authenticate}
      registerUser={createRegisterStub().registerUser}
    />,
  );
}

describe('App · accesibilidad de la pantalla completa (FR-015, SC-005)', () => {
  beforeEach(() => goTo('/login'));

  it('vista de login sin violaciones', async () => {
    const { container } = renderStubbed();
    await expectNoA11yViolations(container);
  });

  it('vista de login con errores visibles sin violaciones', async () => {
    const { container } = renderStubbed();
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await userEvent.click(screen.getByRole('button', { name: 'Google' }));
    await expectNoA11yViolations(container);
  });

  it('vista de bienvenida sin violaciones', async () => {
    const { container } = renderStubbed();
    await userEvent.type(screen.getByLabelText('Correo electrónico'), TEST_ACCOUNT.email);
    await userEvent.type(screen.getByLabelText('Contraseña'), TEST_ACCOUNT.password);
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await screen.findByRole('heading', { name: /Bienvenido,/ });
    await expectNoA11yViolations(container);
  });
});

describe('App · enrutamiento y registro de punta a punta (002)', () => {
  beforeEach(() => {
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    localStorage.clear();
    sessionStorage.clear();
    goTo('/registro');
  });

  afterEach(() => vi.restoreAllMocks());

  function renderIntegrated(demoUsers: string | null = DEMO_USERS) {
    const { authenticate, registerUser } = createComposition({
      demoUsers: demoUsers ?? undefined,
      delayMs: 0,
    });
    const view = render(<App authenticate={authenticate} registerUser={registerUser} />);
    return { ...view, user: userEvent.setup() };
  }

  async function paste(user: ReturnType<typeof userEvent.setup>, label: string, text: string) {
    await user.click(screen.getByLabelText(label));
    await user.paste(text);
  }

  async function register(
    user: ReturnType<typeof userEvent.setup>,
    overrides: Partial<typeof VALID_REGISTRATION> = {},
  ) {
    const data = { ...VALID_REGISTRATION, ...overrides };
    await paste(user, 'Nombre completo', data.fullName);
    await paste(user, 'Correo electrónico', data.email);
    await paste(user, 'Contraseña', data.password);
    await paste(user, 'Confirmar contraseña', data.confirmPassword);
    await user.click(screen.getByRole('checkbox', { name: /Acepto los/ }));
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
  }

  const SUCCESS = '¡Registro exitoso! Ya puedes iniciar sesión.';

  it('US1/AC1 FR-012: registrarse lleva a /login con el aviso de registro exitoso', async () => {
    const { user } = renderIntegrated();

    await register(user);

    expect(await screen.findByText(SUCCESS)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeInTheDocument();
  });

  it('US1/AC5 FR-013: la cuenta recién creada inicia sesión sin recargar', async () => {
    const { user } = renderIntegrated();
    await register(user);
    await screen.findByText(SUCCESS);

    await paste(user, 'Correo electrónico', VALID_REGISTRATION.email.toUpperCase());
    await paste(user, 'Contraseña', VALID_REGISTRATION.password);
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(
      await screen.findByRole('heading', { name: '¡Bienvenido, Diego Martínez!' }),
    ).toBeInTheDocument();
  });

  it('FR-012: entrar directo a /login no muestra el aviso', () => {
    goTo('/login');
    renderIntegrated();

    expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument();
  });

  it('FR-012 Edge: recargar /login tras registrarse (remontar la app) no muestra el aviso', async () => {
    const first = renderIntegrated();
    await register(first.user);
    await screen.findByText(SUCCESS);
    first.unmount();

    renderIntegrated();

    expect(window.location.pathname).toBe('/login');
    expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument();
  });

  it('US3/AC1 FR-017: "Inicia sesión" va a /login sin aviso de éxito', async () => {
    const { user } = renderIntegrated();

    await user.click(screen.getByRole('link', { name: 'Inicia sesión' }));

    expect(window.location.pathname).toBe('/login');
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeInTheDocument();
    expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument();
  });

  it('US3/AC2 FR-018: "Regístrate" va a la pantalla de registro', async () => {
    goTo('/login');
    const { user } = renderIntegrated();

    await user.click(screen.getByRole('link', { name: 'Regístrate' }));

    expect(window.location.pathname).toBe('/registro');
    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' })).toBeInTheDocument();
  });

  it('Edge: atrás/adelante muestran la pantalla correcta y el aviso no reaparece', async () => {
    const { user } = renderIntegrated();
    await register(user);
    await screen.findByText(SUCCESS);

    await user.click(screen.getByRole('link', { name: 'Regístrate' }));
    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' })).toBeInTheDocument();

    await act(async () => window.history.back());
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeInTheDocument(),
    );
    expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument();
  });

  it.each([['/'], ['/no-existe']])('Edge: la ruta %s se reemplaza por /login', (path) => {
    goTo(path);
    renderIntegrated();

    expect(window.location.pathname).toBe('/login');
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeInTheDocument();
  });

  it('US2/AC8 FR-010: registrar el correo de una cuenta de demostración (con mayúsculas) muestra la alerta genérica', async () => {
    const { user } = renderIntegrated();

    await register(user, { email: TEST_ACCOUNT.email.toUpperCase() });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos crear la cuenta. Revisa tus datos o inicia sesión.',
    );
    expect(window.location.pathname).toBe('/registro');
    expect(screen.getByLabelText('Correo electrónico')).not.toHaveAttribute('aria-invalid');
  });

  it('Edge FR-022: con la configuración de cuentas inválida el registro no está disponible', async () => {
    const { user } = renderIntegrated(null);

    await register(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Servicio de registro no disponible. Intenta más tarde.',
    );
  });

  it('FR-014: tras registrarse, la URL, el historial y el almacenamiento no contienen datos del usuario', async () => {
    const { user } = renderIntegrated();

    await register(user);
    await screen.findByText(SUCCESS);

    const exposed = [
      window.location.href,
      JSON.stringify(window.history.state),
      JSON.stringify({ ...localStorage }),
      JSON.stringify({ ...sessionStorage }),
    ].join(' ');
    for (const secret of [
      VALID_REGISTRATION.fullName,
      VALID_REGISTRATION.email,
      VALID_REGISTRATION.password,
    ]) {
      expect(exposed).not.toContain(secret);
    }
    expect(localStorage).toHaveLength(0);
    expect(sessionStorage).toHaveLength(0);
  });

  it('FR-021: /login con el aviso de éxito no tiene violaciones de accesibilidad', async () => {
    const { container, user } = renderIntegrated();
    await register(user);
    await screen.findByText(SUCCESS);

    await expectNoA11yViolations(container);
  });
});
