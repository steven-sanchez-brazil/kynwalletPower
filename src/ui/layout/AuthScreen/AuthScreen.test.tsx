import { render, screen } from '@testing-library/react';
import { AuthScreen } from './AuthScreen';

describe('AuthScreen (contracts/ui-register.md § Estructura)', () => {
  it('US6/AC1: el panel de marca (banner) precede al formulario (main)', () => {
    render(
      <AuthScreen title="Título" subtitle="Subtítulo">
        <form aria-label="formulario" />
      </AuthScreen>,
    );

    const banner = screen.getByRole('banner');
    const main = screen.getByRole('main');
    expect(banner.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('US6/AC2: el formulario (children) queda dentro de main y el logo siempre está en el banner', () => {
    render(
      <AuthScreen title="Título" subtitle="Subtítulo">
        <form aria-label="formulario" />
      </AuthScreen>,
    );

    expect(screen.getByRole('main')).toContainElement(screen.getByRole('form'));
    expect(screen.getByRole('banner')).toHaveTextContent('KynWallet');
  });

  it('US6/AC1 FR-023: reenvía título y subtítulo al panel de marca', () => {
    render(
      <AuthScreen title="Comienza tu camino" subtitle="Crea tu cuenta en minutos.">
        <div />
      </AuthScreen>,
    );

    expect(screen.getByRole('banner')).toHaveTextContent('Comienza tu camino');
    expect(screen.getByRole('banner')).toHaveTextContent('Crea tu cuenta en minutos.');
  });
});
