import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { VALID_REGISTRATION } from '@/test/fixtures';
import { createRegisterStub } from '@/test/registerStub';
import { RegisterScreen } from './RegisterScreen';

function setup(result: Parameters<typeof createRegisterStub>[0] = { kind: 'success' }) {
  const stub = createRegisterStub(result);
  const onRegistered = vi.fn();
  const view = render(
    <RegisterScreen registerUser={stub.registerUser} onRegistered={onRegistered} />,
  );
  return { ...view, stub, onRegistered, user: userEvent.setup() };
}

const focusedName = () => {
  const element = document.activeElement as HTMLElement | null;
  return element?.getAttribute('aria-label') ?? element?.textContent ?? element?.id ?? '';
};

describe('RegisterScreen · accesibilidad (FR-021)', () => {
  it('formulario vacío sin violaciones WCAG 2.1 AA', async () => {
    const { container } = setup();
    await expectNoA11yViolations(container);
  });

  it('con errores visibles sin violaciones', async () => {
    const { container, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    await expectNoA11yViolations(container);
  });

  it('con alerta de rechazo sin violaciones', async () => {
    const { container, user } = setup({ kind: 'rejected' });
    await user.type(screen.getByLabelText('Nombre completo'), VALID_REGISTRATION.fullName);
    await user.type(screen.getByLabelText('Correo electrónico'), VALID_REGISTRATION.email);
    await user.type(screen.getByLabelText('Contraseña'), VALID_REGISTRATION.password);
    await user.type(screen.getByLabelText('Confirmar contraseña'), VALID_REGISTRATION.password);
    await user.click(screen.getByRole('checkbox', { name: /Acepto los/ }));
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    await screen.findByRole('alert');
    await expectNoA11yViolations(container);
  });

  it('con el aviso "Próximamente" sin violaciones', async () => {
    const { container, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Google' }));
    await screen.findByRole('status');
    await expectNoA11yViolations(container);
  });
});

describe('RegisterScreen · operación solo con teclado (SC-005, FR-020)', () => {
  async function typeAndTab(user: ReturnType<typeof userEvent.setup>, text: string) {
    await user.keyboard(text);
    await user.tab();
  }

  async function completeFromName(user: ReturnType<typeof userEvent.setup>) {
    await typeAndTab(user, VALID_REGISTRATION.fullName); // → correo
    await typeAndTab(user, VALID_REGISTRATION.email); // → contraseña
    await typeAndTab(user, VALID_REGISTRATION.password); // → ojo
    await user.tab(); // → confirmación
    await typeAndTab(user, VALID_REGISTRATION.password); // → ojo
    await user.tab(); // → casilla
    await user.keyboard(' '); // marca la casilla
    await user.tab(); // → enlace de términos
    await user.tab(); // → Crear cuenta
  }

  it('SC-005: el flujo válido completo se recorre solo con teclado y registra', async () => {
    const { stub, onRegistered, user } = setup();

    await user.tab();
    expect(screen.getByLabelText('Nombre completo')).toHaveFocus();
    await completeFromName(user);
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toHaveFocus();
    await user.keyboard('{Enter}');

    await waitFor(() => expect(onRegistered).toHaveBeenCalledOnce());
    expect(stub.registerUser).toHaveBeenCalledWith(VALID_REGISTRATION);
  });

  it('SC-005 FR-020: el orden de foco sigue contracts/ui-register.md (§ Teclado)', async () => {
    setup();
    const { user } = { user: userEvent.setup() };

    const order: string[] = [];
    for (let i = 0; i < 12; i += 1) {
      await user.tab();
      order.push(focusedName());
    }

    expect(order).toEqual([
      '', // Nombre completo (input sin texto)
      '',
      '',
      'Mostrar contraseña',
      '',
      'Mostrar contraseña',
      '',
      'términos y condiciones',
      'Crear cuenta',
      'Google',
      'Apple',
      'Inicia sesión',
    ]);
  });

  it('SC-005: el flujo con errores se corrige y se envía solo con teclado', async () => {
    const { stub, onRegistered, user } = setup();

    await user.tab(); // nombre
    await user.keyboard('{Enter}'); // envía vacío: errores y foco en el nombre
    expect(screen.getByText('Ingresa tu nombre completo')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre completo')).toHaveFocus();

    await completeFromName(user);
    await user.keyboard('{Enter}');

    await waitFor(() => expect(onRegistered).toHaveBeenCalledOnce());
    expect(stub.registerUser).toHaveBeenCalledOnce();
  });
});
