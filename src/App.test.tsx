import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createAuthenticate } from '@/application/authenticate';
import { createRegister } from '@/application/register';
import type { DemoAccount } from '@/domain/auth';
import { InMemoryAuthGateway } from '@/infrastructure/InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from '@/infrastructure/InMemoryRegistrationGateway';
import { expectNoA11yViolations } from '@/test/a11y';
import { createAuthStub } from '@/test/authStub';
import { TEST_ACCOUNT, TEST_REGISTRATION } from '@/test/fixtures';
import { createRegisterStub } from '@/test/registerStub';
import { App } from './App';

const renderWithStubs = () =>
  render(
    <App authenticate={createAuthStub().authenticate} register={createRegisterStub().register} />,
  );

describe('App · accesibilidad de la pantalla completa (FR-015, SC-005)', () => {
  it('vista de login sin violaciones', async () => {
    const { container } = renderWithStubs();
    await expectNoA11yViolations(container);
  });

  it('vista de login con errores visibles sin violaciones', async () => {
    const { container } = renderWithStubs();
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await userEvent.click(screen.getByRole('button', { name: 'Google' }));
    await expectNoA11yViolations(container);
  });

  it('vista de bienvenida sin violaciones', async () => {
    const { container } = renderWithStubs();
    await userEvent.type(screen.getByLabelText('Correo electrónico'), TEST_ACCOUNT.email);
    await userEvent.type(screen.getByLabelText('Contraseña'), TEST_ACCOUNT.password);
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await screen.findByRole('heading', { name: /Bienvenido,/ });
    await expectNoA11yViolations(container);
  });
});

describe('App · US4 Moverse entre Inicio de sesión y Registro', () => {
  it('US4-1: "Regístrate" muestra Registro con el titular de su panel de marca', async () => {
    renderWithStubs();
    await userEvent.click(screen.getByRole('button', { name: 'Regístrate' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Crea tu cuenta' })).toBeInTheDocument();
    expect(screen.getByText(/camino financiero\./)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Bienvenido de nuevo' })).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('US4-1: el login conserva su propio titular en el panel de marca', () => {
    renderWithStubs();
    expect(screen.getByText(/sin fronteras\./)).toBeInTheDocument();
    expect(screen.queryByText(/camino financiero\./)).not.toBeInTheDocument();
  });

  it('US4-4: "Regístrate" se activa solo con teclado', async () => {
    renderWithStubs();
    screen.getByRole('button', { name: 'Regístrate' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' })).toBeInTheDocument();
  });

  it('US4-2: "Inicia sesión" vuelve al login vacío y el foco va a su título', async () => {
    renderWithStubs();
    await userEvent.click(screen.getByRole('button', { name: 'Regístrate' }));
    await userEvent.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    const heading = screen.getByRole('heading', { level: 1, name: 'Bienvenido de nuevo' });
    expect(heading).toHaveFocus();
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('');
    expect(screen.getByLabelText('Contraseña')).toHaveValue('');
    expect(screen.getByText(/sin fronteras\./)).toBeInTheDocument();
  });

  it('US4-3: los datos escritos en Registro no reaparecen al volver', async () => {
    renderWithStubs();
    await userEvent.click(screen.getByRole('button', { name: 'Regístrate' }));
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Ana Ruiz');
    await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@example.test');
    await userEvent.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    await userEvent.click(screen.getByRole('button', { name: 'Regístrate' }));
    expect(screen.getByLabelText('Nombre completo')).toHaveValue('');
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('');
  });

  it('US4-5, FR-016: tras recargar (un App nuevo) siempre se arranca en el login', async () => {
    const first = renderWithStubs();
    await userEvent.click(screen.getByRole('button', { name: 'Regístrate' }));
    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' })).toBeInTheDocument();
    first.unmount();
    renderWithStubs();
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeInTheDocument();
  });
});

/** App con los gateways reales sobre la MISMA colección, como hace la raíz de composición. */
function renderWithRealGateways(accounts: DemoAccount[] | null = [TEST_ACCOUNT]) {
  const authenticate = createAuthenticate(new InMemoryAuthGateway(accounts, { delayMs: 0 }));
  const register = createRegister(new InMemoryRegistrationGateway(accounts, { delayMs: 0 }));
  return render(<App authenticate={authenticate} register={register} />);
}

async function completeRegistration(email = TEST_REGISTRATION.email) {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Regístrate' }));
  await user.type(screen.getByLabelText('Nombre completo'), TEST_REGISTRATION.fullName);
  await user.type(screen.getByLabelText('Correo electrónico'), email);
  await user.type(screen.getByLabelText('Contraseña'), TEST_REGISTRATION.password);
  await user.type(screen.getByLabelText('Confirmar contraseña'), TEST_REGISTRATION.password);
  await user.click(screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }));
  await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
  return user;
}

async function logIn(user: ReturnType<typeof userEvent.setup>, password: string) {
  await user.type(screen.getByLabelText('Correo electrónico'), TEST_REGISTRATION.email);
  await user.type(screen.getByLabelText('Contraseña'), password);
  await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
}

describe('App · integración registro → inicio de sesión (FR-014, SC-002a)', () => {
  it('US1-7, SC-002a: la cuenta recién registrada inicia sesión y ve su nombre', async () => {
    renderWithRealGateways();
    const user = await completeRegistration();
    await user.click(await screen.findByRole('button', { name: 'Ir a iniciar sesión' }));
    await logIn(user, TEST_REGISTRATION.password);
    expect(
      await screen.findByRole('heading', { name: '¡Bienvenido, Ana Ruiz!' }),
    ).toBeInTheDocument();
  });

  it('US1-8: la cuenta registrada con otra contraseña → error genérico', async () => {
    renderWithRealGateways();
    const user = await completeRegistration();
    await user.click(await screen.findByRole('button', { name: 'Ir a iniciar sesión' }));
    await logIn(user, 'otra-clave-99');
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos');
  });

  it('US3-1, FR-012: registrar el correo de una cuenta de demostración → mensaje neutro', async () => {
    renderWithRealGateways();
    await completeRegistration(TEST_ACCOUNT.email);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible crear la cuenta con ese correo. Intenta con otro o inicia sesión.',
    );
  });

  it('US3-1: registrar dos veces el mismo correo en la sesión → mensaje neutro', async () => {
    renderWithRealGateways();
    const user = await completeRegistration();
    await user.click(await screen.findByRole('button', { name: 'Ir a iniciar sesión' }));
    await completeRegistration();
    expect(await screen.findByRole('alert')).toHaveTextContent('No fue posible crear la cuenta');
  });

  it('FR-023: sin cuentas de demostración (null) el registro informa que no está disponible', async () => {
    renderWithRealGateways(null);
    await completeRegistration();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Servicio de registro no disponible. Intenta más tarde.',
    );
  });

  it('US1-9, FR-015: con una colección nueva (recarga) la cuenta ya no existe', async () => {
    const first = renderWithRealGateways();
    const user = await completeRegistration();
    await screen.findByRole('button', { name: 'Ir a iniciar sesión' });
    first.unmount();

    renderWithRealGateways();
    await logIn(user, TEST_REGISTRATION.password);
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos');
  });
});

describe('App · accesibilidad de Registro (FR-021, SC-005)', () => {
  it('vista de Registro sin violaciones', async () => {
    const { container } = renderWithStubs();
    await userEvent.click(screen.getByRole('button', { name: 'Regístrate' }));
    await expectNoA11yViolations(container);
  });

  it('vista de Registro con errores visibles y aviso sin violaciones', async () => {
    const { container } = renderWithStubs();
    await userEvent.click(screen.getByRole('button', { name: 'Regístrate' }));
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    await userEvent.click(screen.getByRole('button', { name: 'Google' }));
    await expectNoA11yViolations(container);
  });

  it('vista de Registro con mensaje de correo ya registrado sin violaciones', async () => {
    const { container } = render(
      <App
        authenticate={createAuthStub().authenticate}
        register={createRegisterStub({ kind: 'email-taken' }).register}
      />,
    );
    await completeRegistration();
    await screen.findByRole('alert');
    await expectNoA11yViolations(container);
  });

  it('vista de confirmación sin violaciones', async () => {
    const { container } = renderWithStubs();
    await completeRegistration();
    await screen.findByRole('heading', { name: /Cuenta creada/ });
    await expectNoA11yViolations(container);
  });
});
