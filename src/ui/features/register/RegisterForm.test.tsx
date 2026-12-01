import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRegisterStub } from '@/test/registerStub';
import { TEST_REGISTRATION } from '@/test/fixtures';
import { RegisterForm } from './RegisterForm';

function setup(stub = createRegisterStub(), onGoToLogin = vi.fn()) {
  const user = userEvent.setup();
  render(<RegisterForm register={stub.register} onGoToLogin={onGoToLogin} />);
  const fullName = screen.getByLabelText('Nombre completo');
  const email = screen.getByLabelText('Correo electrónico');
  const password = screen.getByLabelText('Contraseña');
  const confirm = screen.getByLabelText('Confirmar contraseña');
  const terms = screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' });
  const submit = () => user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
  /** Completa todos los campos con datos válidos y marca los términos. */
  const fillValid = async (overrides: { email?: string } = {}) => {
    await user.type(fullName, TEST_REGISTRATION.fullName);
    await user.type(email, overrides.email ?? TEST_REGISTRATION.email);
    await user.type(password, TEST_REGISTRATION.password);
    await user.type(confirm, TEST_REGISTRATION.password);
    await user.click(terms);
  };
  return { user, stub, onGoToLogin, fullName, email, password, confirm, terms, submit, fillValid };
}

describe('RegisterForm · US1 Crear una cuenta con datos válidos', () => {
  it('US1-1: datos válidos → confirmación con el nombre y el botón para iniciar sesión', async () => {
    const { stub, fillValid, submit } = setup();
    await fillValid();
    await submit();
    expect(
      await screen.findByRole('heading', { level: 1, name: '¡Cuenta creada, Ana Ruiz!' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ir a iniciar sesión' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Correo electrónico')).not.toBeInTheDocument();
    expect(stub.register).toHaveBeenCalledWith({
      fullName: TEST_REGISTRATION.fullName,
      email: TEST_REGISTRATION.email,
      password: TEST_REGISTRATION.password,
    });
  });

  it('US1-2: durante la espera el botón está ocupado y no admite reenvíos', async () => {
    const { user, stub, fillValid, submit } = setup();
    stub.defer();
    await fillValid();
    await submit();
    const busy = screen.getByRole('button', { name: 'Creando cuenta…' });
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute('aria-busy', 'true');
    await user.click(busy);
    await user.keyboard('{Enter}');
    expect(stub.register).toHaveBeenCalledOnce();
    await act(async () => stub.release());
    expect(await screen.findByRole('heading', { name: /Cuenta creada/ })).toBeVisible();
  });

  it('US1-3: acepta el correo con mayúsculas y espacios y registra', async () => {
    const { stub, fillValid, submit } = setup();
    await fillValid({ email: '  ANA.Ruiz@Example.test ' });
    await submit();
    // El input type="email" recorta espacios; el caso de uso normaliza mayúsculas.
    expect(stub.register).toHaveBeenCalledWith({
      fullName: TEST_REGISTRATION.fullName,
      email: expect.stringMatching(/^\s*ana\.ruiz@example\.test\s*$/i),
      password: TEST_REGISTRATION.password,
    });
    expect(await screen.findByRole('heading', { name: /Cuenta creada/ })).toBeVisible();
  });

  it('US1-4: Enter en un campo de texto envía el formulario', async () => {
    const { user, stub, fullName, email, password, confirm, terms } = setup();
    await user.type(fullName, TEST_REGISTRATION.fullName);
    await user.type(email, TEST_REGISTRATION.email);
    await user.type(password, TEST_REGISTRATION.password);
    await user.click(terms);
    await user.type(confirm, `${TEST_REGISTRATION.password}{Enter}`);
    expect(stub.register).toHaveBeenCalledOnce();
    expect(await screen.findByRole('heading', { name: /Cuenta creada/ })).toBeVisible();
  });

  it('US1-5: "Ir a iniciar sesión" invoca onGoToLogin', async () => {
    const { user, onGoToLogin, fillValid, submit } = setup();
    await fillValid();
    await submit();
    await user.click(await screen.findByRole('button', { name: 'Ir a iniciar sesión' }));
    expect(onGoToLogin).toHaveBeenCalledOnce();
  });

  it('US1-6: al aparecer la confirmación el foco va a su mensaje', async () => {
    const { fillValid, submit } = setup();
    await fillValid();
    await submit();
    expect(await screen.findByRole('heading', { name: /Cuenta creada/ })).toHaveFocus();
  });
});

describe('RegisterForm · US2 Validar los campos antes de enviar', () => {
  it('US2-1: envío vacío → un mensaje por campo y por casilla, sin registrar y con foco en el nombre', async () => {
    const { stub, fullName, submit } = setup();
    await submit();
    for (const message of [
      'Ingresa tu nombre completo',
      'Ingresa tu correo electrónico',
      'Ingresa tu contraseña',
      'Confirma tu contraseña',
      'Debes aceptar los términos y condiciones',
    ]) {
      expect(screen.getByText(message)).toBeVisible();
    }
    expect(stub.register).not.toHaveBeenCalled();
    expect(fullName).toHaveFocus();
  });

  it('FR-009: el foco va al primer campo con error, en el orden del formulario', async () => {
    const { user, stub, email, password, confirm, terms, fillValid, submit } = setup();
    await fillValid();

    await user.click(terms); // desmarca: solo falla la casilla
    await submit();
    expect(terms).toHaveFocus();

    await user.clear(confirm);
    await user.type(confirm, 'otra-clave-99');
    await submit();
    expect(confirm).toHaveFocus();

    await user.clear(password);
    await user.type(password, '1234567');
    await submit();
    expect(password).toHaveFocus();

    await user.clear(email);
    await user.type(email, 'usuario@');
    await submit();
    expect(email).toHaveFocus();
    expect(stub.register).not.toHaveBeenCalled();
  });

  it.each([
    ['A', 'El nombre debe tener al menos 2 caracteres'],
    ['Ana1', 'El nombre solo puede incluir letras, espacios, apóstrofes, guiones y puntos'],
    ['<b>x</b>', 'El nombre solo puede incluir letras, espacios, apóstrofes, guiones y puntos'],
  ])('US2-2: nombre %j y salir del campo → mensaje del nombre', async (value, message) => {
    const { user, fullName } = setup();
    await user.type(fullName, value);
    await user.tab();
    expect(screen.getByText(message)).toBeVisible();
  });

  it('US2-2: nombre de más de 80 caracteres → "El nombre no puede superar 80 caracteres"', async () => {
    const { user, fullName } = setup();
    await user.click(fullName);
    await user.paste('a'.repeat(81));
    await user.tab();
    expect(screen.getByText('El nombre no puede superar 80 caracteres')).toBeVisible();
  });

  it('US2-3: "usuario@" y salir del campo → mensaje de correo válido', async () => {
    const { user, email } = setup();
    await user.type(email, 'usuario@');
    await user.tab();
    expect(screen.getByText('Ingresa un correo electrónico válido')).toBeVisible();
  });

  it('US2-4: contraseñas de 7 y de 129 caracteres → su mensaje de longitud', async () => {
    const { user, password } = setup();
    await user.type(password, '1234567');
    await user.tab();
    expect(screen.getByText('La contraseña debe tener al menos 8 caracteres')).toBeVisible();
    await user.clear(password);
    await user.click(password);
    await user.paste('a'.repeat(129));
    await user.tab();
    expect(screen.getByText('La contraseña no puede superar 128 caracteres')).toBeVisible();
  });

  it('US2-5: confirmación distinta → "Las contraseñas no coinciden"', async () => {
    const { user, password, confirm } = setup();
    await user.type(password, TEST_REGISTRATION.password);
    await user.type(confirm, 'otra-clave-99');
    await user.tab();
    expect(screen.getByText('Las contraseñas no coinciden')).toBeVisible();
  });

  it('US2-6: editar la contraseña reevalúa la confirmación', async () => {
    const { user, password, confirm } = setup();
    await user.type(password, TEST_REGISTRATION.password);
    await user.type(confirm, TEST_REGISTRATION.password);
    await user.tab();
    expect(screen.queryByText('Las contraseñas no coinciden')).not.toBeInTheDocument();
    await user.click(password);
    await user.keyboard('x');
    expect(screen.getByText('Las contraseñas no coinciden')).toBeVisible();
    await user.keyboard('{Backspace}');
    expect(screen.queryByText('Las contraseñas no coinciden')).not.toBeInTheDocument();
  });

  it('US2-7: sin términos → mensaje junto a la casilla, que desaparece al marcarla', async () => {
    const { user, stub, terms, fillValid, submit } = setup();
    await fillValid();
    await user.click(terms);
    await submit();
    expect(screen.getByText('Debes aceptar los términos y condiciones')).toBeVisible();
    expect(stub.register).not.toHaveBeenCalled();
    await user.click(terms);
    expect(screen.queryByText('Debes aceptar los términos y condiciones')).not.toBeInTheDocument();
  });

  it('US2-8: corregir el valor oculta el mensaje de ese campo', async () => {
    const { user, email } = setup();
    await user.type(email, 'usuario@');
    await user.tab();
    expect(screen.getByText('Ingresa un correo electrónico válido')).toBeVisible();
    await user.click(email);
    await user.type(email, 'example.test');
    expect(screen.queryByText('Ingresa un correo electrónico válido')).not.toBeInTheDocument();
  });

  it('US2-9: cada error está vinculado a su control con aria-invalid y aria-describedby', async () => {
    const { fullName, email, password, confirm, terms, submit } = setup();
    await submit();
    expect(fullName).toHaveAccessibleDescription('Ingresa tu nombre completo');
    expect(email).toHaveAccessibleDescription('Ingresa tu correo electrónico');
    expect(password).toHaveAccessibleDescription('Ingresa tu contraseña');
    expect(confirm).toHaveAccessibleDescription('Confirma tu contraseña');
    expect(terms).toHaveAccessibleDescription('Debes aceptar los términos y condiciones');
    for (const control of [fullName, email, password, confirm, terms]) {
      expect(control).toHaveAttribute('aria-invalid', 'true');
    }
  });

  it('Caso límite: el texto pegado se valida igual que el escrito', async () => {
    const { user, email } = setup();
    await user.click(email);
    await user.paste('usuario@');
    await user.tab();
    expect(screen.getByText('Ingresa un correo electrónico válido')).toBeVisible();
  });
});

const EMAIL_TAKEN =
  'No fue posible crear la cuenta con ese correo. Intenta con otro o inicia sesión.';

describe('RegisterForm · US3 Correo ya registrado y servicio no disponible', () => {
  const taken = () => createRegisterStub({ kind: 'email-taken' });

  it('US3-1: correo ya registrado → alerta neutra, sin confirmación', async () => {
    const { fillValid, submit } = setup(taken());
    await fillValid();
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(EMAIL_TAKEN);
    expect(screen.queryByRole('heading', { name: /Cuenta creada/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/ya está registrado|ya existe/i)).not.toBeInTheDocument();
  });

  it('US3-2: el correo con mayúsculas y espacios llega al caso de uso y recibe el mismo trato', async () => {
    const stub = taken();
    const { fillValid, submit } = setup(stub);
    await fillValid({ email: '  ANA.Ruiz@Example.test ' });
    await submit();
    expect(stub.register).toHaveBeenCalledOnce();
    expect(await screen.findByRole('alert')).toHaveTextContent(EMAIL_TAKEN);
  });

  it('US3-3: conserva nombre y correo, vacía las contraseñas y enfoca el correo', async () => {
    const { fullName, email, password, confirm, terms, fillValid, submit } = setup(taken());
    await fillValid();
    await submit();
    await screen.findByRole('alert');
    expect(fullName).toHaveValue(TEST_REGISTRATION.fullName);
    expect(email).toHaveValue(TEST_REGISTRATION.email);
    expect(password).toHaveValue('');
    expect(confirm).toHaveValue('');
    expect(terms).toBeChecked();
    expect(email).toHaveFocus();
  });

  it('US3-4: editar cualquier campo oculta el mensaje', async () => {
    const { user, fullName, fillValid, submit } = setup(taken());
    await fillValid();
    await submit();
    await screen.findByRole('alert');
    await user.type(fullName, 'x');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('FR-023: servicio no disponible → alerta sin detalles y datos conservados', async () => {
    const { fullName, email, fillValid, submit } = setup(
      createRegisterStub({ kind: 'unavailable' }),
    );
    await fillValid();
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Servicio de registro no disponible. Intenta más tarde.',
    );
    expect(screen.queryByRole('heading', { name: /Cuenta creada/ })).not.toBeInTheDocument();
    expect(fullName).toHaveValue(TEST_REGISTRATION.fullName);
    expect(email).toHaveValue(TEST_REGISTRATION.email);
  });
});

describe('RegisterForm · US4 Volver al inicio de sesión (FR-016)', () => {
  it('US4-2: "Inicia sesión" invoca onGoToLogin', async () => {
    const { user, onGoToLogin } = setup();
    expect(screen.getByText('¿Ya tienes cuenta?')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    expect(onGoToLogin).toHaveBeenCalledOnce();
  });

  it('US4-4: "Inicia sesión" se alcanza y se activa solo con teclado', async () => {
    const { user, onGoToLogin } = setup();
    screen.getByRole('button', { name: 'Inicia sesión' }).focus();
    await user.keyboard('{Enter}');
    expect(onGoToLogin).toHaveBeenCalledOnce();
  });

  it('al llegar a Registro el foco va al título', () => {
    setup();
    expect(screen.getByRole('heading', { level: 1, name: 'Crea tu cuenta' })).toHaveFocus();
  });
});

/** Control "Mostrar contraseña" número `index` (0 = contraseña, 1 = confirmación). */
function toggleAt(index: number): HTMLElement {
  const toggle = screen.getAllByRole('button', { name: 'Mostrar contraseña' })[index];
  if (!toggle) throw new Error(`No existe el control de visibilidad ${index}`);
  return toggle;
}

describe('RegisterForm · US5 Mostrar u ocultar las contraseñas', () => {
  it('US5-1, US5-2: el control muestra y vuelve a ocultar la contraseña', async () => {
    const { user, password } = setup();
    await user.type(password, 'clave-visible-1');
    expect(password).toHaveAttribute('type', 'password');

    await user.click(toggleAt(0));
    expect(password).toHaveAttribute('type', 'text');
    expect(password).toHaveValue('clave-visible-1');
    expect(screen.getByRole('button', { name: 'Ocultar contraseña' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Ocultar contraseña' }));
    expect(password).toHaveAttribute('type', 'password');
    expect(screen.getAllByRole('button', { name: 'Mostrar contraseña' })).toHaveLength(2);
  });

  it('US5-3: los dos controles son independientes', async () => {
    const { user, password, confirm } = setup();
    await user.click(toggleAt(1));
    expect(confirm).toHaveAttribute('type', 'text');
    expect(password).toHaveAttribute('type', 'password');
    expect(screen.getAllByRole('button', { name: 'Mostrar contraseña' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Ocultar contraseña' })).toHaveLength(1);
  });

  it('US5-4: los controles se alcanzan y activan con teclado y aria-pressed refleja el estado', async () => {
    const { user, password } = setup();
    await user.click(password);
    await user.tab();
    const toggle = toggleAt(0);
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.keyboard('{Enter}');
    expect(password).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Ocultar contraseña' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.keyboard(' ');
    expect(password).toHaveAttribute('type', 'password');
  });
});

describe('RegisterForm · US6 Elementos del diseño fuera de alcance', () => {
  const NOTICE = 'Función no disponible en esta demostración';

  it.each([['Google'], ['Apple'], ['términos y condiciones']])(
    'US6-1: "%s" muestra el aviso y conserva los datos y la casilla',
    async (name) => {
      const { user, stub, fullName, email, terms } = setup();
      await user.type(fullName, TEST_REGISTRATION.fullName);
      await user.type(email, TEST_REGISTRATION.email);
      await user.click(terms);
      await user.click(screen.getByRole('button', { name }));
      expect(screen.getByRole('status')).toHaveTextContent(NOTICE);
      expect(fullName).toHaveValue(TEST_REGISTRATION.fullName);
      expect(email).toHaveValue(TEST_REGISTRATION.email);
      expect(terms).toBeChecked();
      expect(stub.register).not.toHaveBeenCalled();
    },
  );

  it('US6-2: activar el enlace "términos y condiciones" no cambia la casilla sin marcar', async () => {
    const { user, terms } = setup();
    await user.click(screen.getByRole('button', { name: 'términos y condiciones' }));
    expect(terms).not.toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent(NOTICE);
  });

  it('el aviso desaparece al enviar el formulario', async () => {
    const { user, submit } = setup();
    await user.click(screen.getByRole('button', { name: 'Google' }));
    await submit();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('RegisterForm · seguridad (FR-019, FR-015)', () => {
  it.each([
    ['registro correcto', { kind: 'success', displayName: 'Ana Ruiz' }],
    ['correo ya registrado', { kind: 'email-taken' }],
    ['servicio no disponible', { kind: 'unavailable' }],
  ] as const)(
    'la contraseña no aparece en el DOM, la URL, la consola ni el almacenamiento (%s)',
    async (_label, result) => {
      const setItem = vi.spyOn(Storage.prototype, 'setItem');
      const consoleSpies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) =>
        vi.spyOn(console, method),
      );

      const { fillValid, submit } = setup(createRegisterStub(result));
      await fillValid();
      await submit();
      await screen.findByRole(result.kind === 'success' ? 'heading' : 'alert', {
        name: result.kind === 'success' ? /Cuenta creada/ : undefined,
      });

      const serialized = [
        document.body.textContent ?? '',
        window.location.href,
        ...setItem.mock.calls.flat(),
        ...consoleSpies.flatMap((spy) => spy.mock.calls.flat().map(String)),
      ].join('\n');
      expect(serialized).not.toContain(TEST_REGISTRATION.password);
      expect(setItem).not.toHaveBeenCalled();

      setItem.mockRestore();
      consoleSpies.forEach((spy) => spy.mockRestore());
    },
  );
});

describe('RegisterForm · teclado (FR-020)', () => {
  it('FR-020: orden de tabulación según contracts/ui-register.md', async () => {
    const { user } = setup();
    const expected = [
      screen.getByLabelText('Nombre completo'),
      screen.getByLabelText('Correo electrónico'),
      screen.getByLabelText('Contraseña'),
      toggleAt(0),
      screen.getByLabelText('Confirmar contraseña'),
      toggleAt(1),
      screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }),
      screen.getByRole('button', { name: 'términos y condiciones' }),
      screen.getByRole('button', { name: 'Crear cuenta' }),
      screen.getByRole('button', { name: 'Google' }),
      screen.getByRole('button', { name: 'Apple' }),
      screen.getByRole('button', { name: 'Inicia sesión' }),
    ];
    for (const element of expected) {
      await user.tab();
      expect(element).toHaveFocus();
    }
  });
});
