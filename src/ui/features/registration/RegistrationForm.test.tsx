import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RegistrationForm } from './RegistrationForm';

describe('RegistrationForm · US1', () => {
  it('registers valid data after terms acceptance and reports success', async () => {
    const user = userEvent.setup();
    const register = vi.fn().mockResolvedValue({ kind: 'created' });
    const onRegistered = vi.fn();

    render(<RegistrationForm register={register} onRegistered={onRegistered} onLogin={vi.fn()} />);

    await user.type(screen.getByLabelText('Nombre completo'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ada@example.test');
    await user.type(screen.getByLabelText('Contraseña'), 'password1');
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'password1');
    await user.click(screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }));
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    await waitFor(() => {
      expect(register).toHaveBeenCalledWith({
        fullName: 'Ada Lovelace',
        email: 'ada@example.test',
        password: 'password1',
        confirmPassword: 'password1',
        acceptedTerms: true,
      });
    });
    expect(onRegistered).toHaveBeenCalledOnce();
  });

  it('shows a duplicate-email error without reporting success', async () => {
    const user = userEvent.setup();
    const register = vi.fn().mockResolvedValue({ kind: 'email-already-registered' });
    const onRegistered = vi.fn();

    render(<RegistrationForm register={register} onRegistered={onRegistered} onLogin={vi.fn()} />);

    await user.type(screen.getByLabelText('Nombre completo'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ada@example.test');
    await user.type(screen.getByLabelText('Contraseña'), 'password1');
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'password1');
    await user.click(screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }));
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByText(/correo.*registrad|ya existe/i)).toBeInTheDocument();
    expect(onRegistered).not.toHaveBeenCalled();
  });
});

describe('RegistrationForm · US2', () => {
  it('shows inline errors for invalid fields, prevents submission, and focuses the first error', async () => {
    const user = userEvent.setup();
    const register = vi.fn().mockResolvedValue({ kind: 'created' });
    const onRegistered = vi.fn();

    render(<RegistrationForm register={register} onRegistered={onRegistered} onLogin={vi.fn()} />);
    await user.type(screen.getByLabelText('Nombre completo'), 'Ada');
    await user.type(screen.getByLabelText('Correo electrónico'), 'invalid-email');
    await user.type(screen.getByLabelText('Contraseña'), 'short');
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'different');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByText(/nombre y apellido/i)).toBeInTheDocument();
    expect(screen.getByText(/correo electrónico válido/i)).toBeInTheDocument();
    expect(screen.getByText(/al menos 8 caracteres/i)).toBeInTheDocument();
    expect(screen.getByText(/contraseñas no coinciden/i)).toBeInTheDocument();
    expect(screen.getByText(/aceptar los términos/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre completo')).toHaveFocus();
    expect(register).not.toHaveBeenCalled();
    expect(onRegistered).not.toHaveBeenCalled();
  });

  it('validates on blur and clears a field error when corrected', async () => {
    const user = userEvent.setup();
    const register = vi.fn();
    render(<RegistrationForm register={register} onRegistered={vi.fn()} onLogin={vi.fn()} />);
    const email = screen.getByLabelText('Correo electrónico');

    await user.type(email, 'invalid-email');
    await user.tab();
    expect(await screen.findByText(/correo electrónico válido/i)).toBeInTheDocument();

    await user.clear(email);
    await user.type(email, 'ada@example.test');
    expect(screen.queryByText(/correo electrónico válido/i)).not.toBeInTheDocument();
  });

  it('shows all required-field errors when submitted empty', async () => {
    const user = userEvent.setup();
    const register = vi.fn();
    render(<RegistrationForm register={register} onRegistered={vi.fn()} onLogin={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByText(/ingresa tu nombre completo/i)).toBeInTheDocument();
    expect(screen.getByText(/ingresa tu correo/i)).toBeInTheDocument();
    expect(screen.getByText(/ingresa tu contraseña/i)).toBeInTheDocument();
    expect(screen.getByText(/confirma tu contraseña/i)).toBeInTheDocument();
    expect(screen.getByText(/aceptar los términos/i)).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });
});

describe('RegistrationForm · US3', () => {
  it('shows a coming-soon notice for Google and Apple without clearing form data', async () => {
    const user = userEvent.setup();
    render(<RegistrationForm register={vi.fn()} onRegistered={vi.fn()} onLogin={vi.fn()} />);

    await user.type(screen.getByLabelText('Nombre completo'), 'Ada Lovelace');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ada@example.test');
    await user.type(screen.getByLabelText('Contraseña'), 'password1');
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'password1');

    await user.click(screen.getByRole('button', { name: 'Google' }));
    expect(await screen.findByRole('status')).toHaveTextContent(/próximamente/i);
    expect(screen.getByLabelText('Nombre completo')).toHaveValue('Ada Lovelace');
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('ada@example.test');
    expect(screen.getByLabelText('Contraseña')).toHaveValue('password1');

    await user.click(screen.getByRole('button', { name: 'Apple' }));
    expect(await screen.findByRole('status')).toHaveTextContent(/próximamente/i);
    expect(screen.getByLabelText('Confirmar contraseña')).toHaveValue('password1');
  });
});
