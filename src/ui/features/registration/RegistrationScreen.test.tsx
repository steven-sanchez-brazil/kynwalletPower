import { render, screen } from '@testing-library/react';
import { RegistrationForm } from './RegistrationForm';
import { RegistrationScreen } from './RegistrationScreen';

describe('RegistrationScreen', () => {
  it('FR-001/017: renderiza el panel de marca y el formulario de Registro', () => {
    render(
      <RegistrationScreen>
        <RegistrationForm />
      </RegistrationScreen>,
    );
    expect(screen.getByText('Comienza tu')).toBeInTheDocument();
    expect(screen.getByText('camino financiero.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' })).toBeInTheDocument();
  });
});
