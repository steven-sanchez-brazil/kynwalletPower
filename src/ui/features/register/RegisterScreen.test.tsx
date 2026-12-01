import { render, screen } from '@testing-library/react';
import { createRegisterStub } from '@/test/registerStub';
import { RegisterScreen } from './RegisterScreen';

describe('RegisterScreen · fidelidad al diseño 04 · Registro (Figma nodo 31:2)', () => {
  beforeEach(() => {
    const stub = createRegisterStub();
    render(<RegisterScreen registerUser={stub.registerUser} onRegistered={() => undefined} />);
  });

  it('US6/AC1 FR-023: el panel de marca muestra el titular y el texto de apoyo del registro', () => {
    const banner = screen.getByRole('banner');
    expect(banner).toHaveTextContent('Comienza tu camino financiero.');
    expect(banner).toHaveTextContent(
      'Crea tu cuenta en minutos y empieza a enviar, recibir y administrar tu dinero desde cualquier lugar.',
    );
    expect(banner).toHaveTextContent('KynWallet');
  });

  it('FR-001: título y subtítulo del formulario', () => {
    expect(screen.getByRole('heading', { level: 1, name: 'Crea tu cuenta' })).toBeInTheDocument();
    expect(screen.getByText('Completa tus datos para comenzar')).toBeInTheDocument();
  });

  it('FR-001: etiquetas y placeholders exactos del diseño', () => {
    expect(screen.getByLabelText('Nombre completo')).toHaveAttribute(
      'placeholder',
      'Ej: Diego Martínez',
    );
    expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute(
      'placeholder',
      'tucorreo@ejemplo.com',
    );
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('placeholder', '••••••••');
    expect(screen.getByLabelText('Confirmar contraseña')).toHaveAttribute(
      'placeholder',
      '••••••••',
    );
  });

  it('FR-001: botones y acciones del diseño', () => {
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Google' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apple' })).toBeInTheDocument();
  });

  it('FR-002: los campos tienen los autocompletados adecuados para registro', () => {
    expect(screen.getByLabelText('Nombre completo')).toHaveAttribute('autocomplete', 'name');
    expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('autocomplete', 'email');
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('autocomplete', 'new-password');
    expect(screen.getByLabelText('Confirmar contraseña')).toHaveAttribute(
      'autocomplete',
      'new-password',
    );
  });
});
