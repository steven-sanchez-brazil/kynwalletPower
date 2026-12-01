import { render, screen } from '@testing-library/react';
import { expectNoA11yViolations } from '@/test/a11y';
import { BrandPanel } from './BrandPanel';

const props = {
  title: (
    <>
      Comienza tu
      <br />
      camino financiero.
    </>
  ),
  subtitle: 'Crea tu cuenta en minutos y empieza a enviar, recibir y administrar tu dinero.',
};

describe('BrandPanel (FR-024)', () => {
  it('muestra el titular y el texto de apoyo recibidos por props', () => {
    render(<BrandPanel {...props} />);
    expect(screen.getByText(/camino financiero\./)).toBeInTheDocument();
    expect(screen.getByText(props.subtitle)).toBeInTheDocument();
  });

  it('mantiene el logo y la tarjeta ilustrativa, que es decorativa', () => {
    render(<BrandPanel {...props} />);
    expect(screen.getByText('KynWallet')).toBeInTheDocument();
    expect(screen.getByText('Kyn Card').closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('FR-021: no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<BrandPanel {...props} />);
    await expectNoA11yViolations(container);
  });
});
