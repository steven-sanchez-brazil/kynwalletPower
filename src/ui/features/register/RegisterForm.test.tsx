import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VALID_REGISTRATION } from '@/test/fixtures';
import { createRegisterStub } from '@/test/registerStub';
import { RegisterForm } from './RegisterForm';

type User = ReturnType<typeof userEvent.setup>;

async function fillValid(user: User) {
  await user.type(screen.getByLabelText('Nombre completo'), VALID_REGISTRATION.fullName);
  await user.type(screen.getByLabelText('Correo electrónico'), VALID_REGISTRATION.email);
  await user.type(screen.getByLabelText('Contraseña'), VALID_REGISTRATION.password);
  await user.type(
    screen.getByLabelText('Confirmar contraseña'),
    VALID_REGISTRATION.confirmPassword,
  );
  await user.click(screen.getByRole('checkbox', { name: /Acepto los/ }));
}

const submitButton = () => screen.getByRole('button', { name: /Crear cuenta|Creando cuenta/ });

async function fillWith(user: User, overrides: Partial<typeof VALID_REGISTRATION>) {
  const data = { ...VALID_REGISTRATION, ...overrides };
  if (data.fullName) await user.type(screen.getByLabelText('Nombre completo'), data.fullName);
  if (data.email) await user.type(screen.getByLabelText('Correo electrónico'), data.email);
  if (data.password) await user.type(screen.getByLabelText('Contraseña'), data.password);
  if (data.confirmPassword) {
    await user.type(screen.getByLabelText('Confirmar contraseña'), data.confirmPassword);
  }
  if (data.acceptedTerms) await user.click(screen.getByRole('checkbox', { name: /Acepto los/ }));
}

function renderForm() {
  const stub = createRegisterStub({ kind: 'success' });
  const onRegistered = vi.fn();
  render(<RegisterForm registerUser={stub.registerUser} onRegistered={onRegistered} />);
  return { stub, onRegistered, user: userEvent.setup() };
}

describe('RegisterForm · crear cuenta con datos válidos (US1)', () => {
  it('US1/AC1: "Crear cuenta" llama una vez al caso de uso con los valores y luego invoca onRegistered', async () => {
    const stub = createRegisterStub({ kind: 'success' });
    const onRegistered = vi.fn();
    const user = userEvent.setup();
    render(<RegisterForm registerUser={stub.registerUser} onRegistered={onRegistered} />);

    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    await waitFor(() => expect(onRegistered).toHaveBeenCalledOnce());
    expect(stub.registerUser).toHaveBeenCalledOnce();
    expect(stub.registerUser).toHaveBeenCalledWith(VALID_REGISTRATION);
  });

  it('US1/AC2: durante el envío el botón muestra "Creando cuenta…", queda deshabilitado y un segundo envío se ignora', async () => {
    const stub = createRegisterStub({ kind: 'success' });
    stub.defer();
    const onRegistered = vi.fn();
    const user = userEvent.setup();
    render(<RegisterForm registerUser={stub.registerUser} onRegistered={onRegistered} />);
    await fillValid(user);

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    const button = screen.getByRole('button', { name: 'Creando cuenta…' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    await user.type(screen.getByLabelText('Nombre completo'), '{Enter}');
    expect(stub.registerUser).toHaveBeenCalledOnce();
    expect(onRegistered).not.toHaveBeenCalled();

    await act(async () => stub.release());
    await waitFor(() => expect(onRegistered).toHaveBeenCalledOnce());
  });

  it('US1/AC4: Enter en cualquier campo envía el formulario igual que el botón', async () => {
    const stub = createRegisterStub({ kind: 'success' });
    const user = userEvent.setup();
    render(<RegisterForm registerUser={stub.registerUser} onRegistered={() => undefined} />);
    await fillValid(user);

    await user.type(screen.getByLabelText('Correo electrónico'), '{Enter}');

    await waitFor(() => expect(stub.registerUser).toHaveBeenCalledOnce());
  });

  it('US1/AC3: la UI entrega el correo sin alterar las mayúsculas (la normalización es del dominio)', async () => {
    const stub = createRegisterStub({ kind: 'success' });
    const user = userEvent.setup();
    render(<RegisterForm registerUser={stub.registerUser} onRegistered={() => undefined} />);
    await fillValid(user);
    await user.clear(screen.getByLabelText('Correo electrónico'));
    await user.type(screen.getByLabelText('Correo electrónico'), 'Diego.Martinez@Example.TEST');

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    await waitFor(() => expect(stub.registerUser).toHaveBeenCalledOnce());
    expect(stub.registerUser.mock.calls[0]?.[0].email).toBe('Diego.Martinez@Example.TEST');
    expect(submitButton()).toBeInTheDocument();
  });
});

describe('RegisterForm · retroalimentación ante datos inválidos (US2)', () => {
  it('US2/AC1: enviar vacío muestra los 5 mensajes, no llama al caso de uso y enfoca "Nombre completo"', async () => {
    const { stub, user } = renderForm();

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    for (const message of [
      'Ingresa tu nombre completo',
      'Ingresa tu correo electrónico',
      'Ingresa tu contraseña',
      'Confirma tu contraseña',
      'Debes aceptar los términos y condiciones',
    ]) {
      expect(screen.getByText(message)).toBeInTheDocument();
    }
    expect(stub.registerUser).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Nombre completo')).toHaveFocus();
  });

  it.each([
    ['correo', { email: '' }, 'Correo electrónico'],
    ['contraseña', { password: '1234567', confirmPassword: '1234567' }, 'Contraseña'],
    ['confirmación', { confirmPassword: 'otra-clave-99' }, 'Confirmar contraseña'],
  ])(
    'US2/AC1 FR-009: el foco va al primer campo con error (%s)',
    async (_label, overrides, field) => {
      const { stub, user } = renderForm();
      await fillWith(user, overrides);

      await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

      expect(stub.registerUser).not.toHaveBeenCalled();
      expect(screen.getByLabelText(field)).toHaveFocus();
    },
  );

  it('US2/AC5: sin marcar términos muestra el mensaje junto a la casilla y la enfoca', async () => {
    const { stub, user } = renderForm();
    await fillWith(user, { acceptedTerms: false });

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    const checkbox = screen.getByRole('checkbox', { name: /Acepto los/ });
    expect(checkbox).toHaveAccessibleDescription('Debes aceptar los términos y condiciones');
    expect(checkbox).toHaveFocus();
    expect(stub.registerUser).not.toHaveBeenCalled();
  });

  it('US2/AC2: un correo inválido muestra su mensaje al salir del campo', async () => {
    const { user } = renderForm();

    await user.type(screen.getByLabelText('Correo electrónico'), 'usuario@');
    await user.tab();

    expect(screen.getByText('Ingresa un correo electrónico válido')).toBeInTheDocument();
  });

  it('US2/AC3: una contraseña corta muestra "La contraseña debe tener al menos 8 caracteres"', async () => {
    const { user } = renderForm();
    await fillWith(user, { password: '1234567', confirmPassword: '1234567' });

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription(
      'La contraseña debe tener al menos 8 caracteres',
    );
  });

  it('US2/AC4: una confirmación distinta muestra "Las contraseñas no coinciden"', async () => {
    const { user } = renderForm();
    await fillWith(user, { confirmPassword: 'otra-clave-99' });

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(screen.getByLabelText('Confirmar contraseña')).toHaveAccessibleDescription(
      'Las contraseñas no coinciden',
    );
  });

  it('US2/AC6: el mensaje desaparece al corregir el valor o marcar la casilla', async () => {
    const { user } = renderForm();
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(screen.getByText('Ingresa tu nombre completo')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nombre completo'), 'Diego Martínez');
    await user.click(screen.getByRole('checkbox', { name: /Acepto los/ }));

    expect(screen.queryByText('Ingresa tu nombre completo')).not.toBeInTheDocument();
    expect(screen.queryByText('Debes aceptar los términos y condiciones')).not.toBeInTheDocument();
  });

  it('US2/AC7: cada campo con error expone aria-invalid y su mensaje como descripción', async () => {
    const { user } = renderForm();

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    for (const [field, message] of [
      ['Nombre completo', 'Ingresa tu nombre completo'],
      ['Correo electrónico', 'Ingresa tu correo electrónico'],
      ['Contraseña', 'Ingresa tu contraseña'],
      ['Confirmar contraseña', 'Confirma tu contraseña'],
    ] as const) {
      const input = screen.getByLabelText(field);
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAccessibleDescription(message);
    }
  });
});

describe('RegisterForm · rechazo y fallos del registro (US2/AC8, FR-022, 5.5)', () => {
  async function submitWith(result: Parameters<typeof createRegisterStub>[0]) {
    const stub = createRegisterStub(result);
    const onRegistered = vi.fn();
    const user = userEvent.setup();
    render(<RegisterForm registerUser={stub.registerUser} onRegistered={onRegistered} />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    return { stub, onRegistered };
  }

  it('US2/AC8: rejected muestra la alerta genérica, no marca ningún campo y conserva todos los valores', async () => {
    const { onRegistered } = await submitWith({ kind: 'rejected' });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(
      'No pudimos crear la cuenta. Revisa tus datos o inicia sesión.',
    );
    for (const field of [
      'Nombre completo',
      'Correo electrónico',
      'Contraseña',
      'Confirmar contraseña',
    ]) {
      expect(screen.getByLabelText(field)).not.toHaveAttribute('aria-invalid');
    }
    expect(screen.getByLabelText('Nombre completo')).toHaveValue(VALID_REGISTRATION.fullName);
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue(VALID_REGISTRATION.email);
    expect(screen.getByLabelText('Contraseña')).toHaveValue(VALID_REGISTRATION.password);
    expect(screen.getByLabelText('Confirmar contraseña')).toHaveValue(
      VALID_REGISTRATION.confirmPassword,
    );
    expect(screen.getByRole('checkbox', { name: /Acepto los/ })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toBeEnabled();
    expect(onRegistered).not.toHaveBeenCalled();
  });

  it('FR-022: unavailable muestra "Servicio de registro no disponible. Intenta más tarde."', async () => {
    await submitWith({ kind: 'unavailable' });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Servicio de registro no disponible. Intenta más tarde.',
    );
    expect(screen.getByLabelText('Contraseña')).toHaveValue(VALID_REGISTRATION.password);
  });

  it('FR-022 [5.5]: una excepción inesperada muestra el mensaje genérico, sin detalles técnicos', async () => {
    const { onRegistered } = await submitWith(new Error('TypeError: secreto-interno en stack'));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Servicio de registro no disponible. Intenta más tarde.');
    expect(document.body).not.toHaveTextContent('secreto-interno');
    expect(onRegistered).not.toHaveBeenCalled();
  });

  it('FR-014: la alerta nunca contiene los valores ingresados', async () => {
    await submitWith({ kind: 'rejected' });

    const alert = await screen.findByRole('alert');
    expect(alert).not.toHaveTextContent(VALID_REGISTRATION.email);
    expect(alert).not.toHaveTextContent(VALID_REGISTRATION.password);
    expect(alert).not.toHaveTextContent(VALID_REGISTRATION.fullName);
  });

  it('US2/AC8: modificar un campo oculta la alerta', async () => {
    await submitWith({ kind: 'rejected' });
    await screen.findByRole('alert');

    await userEvent.type(screen.getByLabelText('Nombre completo'), 'x');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
