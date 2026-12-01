import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VALID_REGISTRATION } from '@/test/fixtures';
import { createRegisterStub } from '@/test/registerStub';
import { RegisterForm } from './RegisterForm';

function renderWithData() {
  const stub = createRegisterStub();
  const user = userEvent.setup();
  render(<RegisterForm registerUser={stub.registerUser} onRegistered={() => undefined} />);
  return { stub, user };
}

describe('RegisterForm · registro con Google o Apple y términos (US4)', () => {
  it.each([['Google'], ['Apple'], ['términos y condiciones']])(
    'US4/AC1: activar "%s" muestra "Próximamente", no crea cuenta',
    async (name) => {
      const { stub, user } = renderWithData();

      await user.click(screen.getByRole('button', { name }));

      expect(await screen.findByRole('status')).toHaveTextContent('Próximamente');
      expect(stub.registerUser).not.toHaveBeenCalled();
    },
  );

  it('US4/AC2: la alerta conserva los datos ya ingresados', async () => {
    const { user } = renderWithData();
    await user.type(screen.getByLabelText('Nombre completo'), VALID_REGISTRATION.fullName);
    await user.type(screen.getByLabelText('Contraseña'), VALID_REGISTRATION.password);

    await user.click(screen.getByRole('button', { name: 'Google' }));

    expect(screen.getByLabelText('Nombre completo')).toHaveValue(VALID_REGISTRATION.fullName);
    expect(screen.getByLabelText('Contraseña')).toHaveValue(VALID_REGISTRATION.password);
  });

  it('US4/AC1: el enlace de términos no marca la casilla y esta conserva su nombre accesible', async () => {
    const { user } = renderWithData();

    await user.click(screen.getByRole('button', { name: 'términos y condiciones' }));

    const checkbox = screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' });
    expect(checkbox).not.toBeChecked();
  });
});
