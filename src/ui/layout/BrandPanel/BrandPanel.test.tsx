import { render, screen } from '@testing-library/react';
import { BrandPanel } from './BrandPanel';

describe('BrandPanel (contracts/ui-register.md)', () => {
  it('US6/AC1 FR-023: muestra el logo, el título y el subtítulo recibidos por props', () => {
    render(
      <BrandPanel
        title={
          <>
            Comienza tu
            <br />
            camino financiero.
          </>
        }
        subtitle="Crea tu cuenta en minutos."
      />,
    );

    expect(screen.getByText('KynWallet')).toBeInTheDocument();
    expect(screen.getByText(/Comienza tu/)).toHaveTextContent('Comienza tucamino financiero.');
    expect(screen.getByText('Crea tu cuenta en minutos.')).toBeInTheDocument();
  });

  it('US6/AC1: la tarjeta ilustrativa está oculta a tecnologías de asistencia', () => {
    const { container } = render(<BrandPanel title="Título" subtitle="Subtítulo" />);

    const card = container.querySelector('[aria-hidden="true"]');
    expect(card).toHaveTextContent('Kyn Card');
    expect(card).toHaveTextContent('STEVEN LUNA');
  });
});
