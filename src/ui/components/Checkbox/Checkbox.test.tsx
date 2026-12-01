import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { Checkbox } from './Checkbox';

function Controlled() {
  const [checked, setChecked] = useState(false);
  return <Checkbox label="Recordarme" checked={checked} onChange={setChecked} />;
}

describe('Checkbox', () => {
  it('US5-2: casilla con etiqueta que alterna su estado', async () => {
    render(<Controlled />);
    const checkbox = screen.getByRole('checkbox', { name: 'Recordarme' });
    expect(checkbox).not.toBeChecked();
    await userEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    await userEvent.click(screen.getByText('Recordarme'));
    expect(checkbox).not.toBeChecked();
  });

  it('FR-015: no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<Controlled />);
    await expectNoA11yViolations(container);
  });

  it('US2/AC5: el label acepta contenido enriquecido y sigue nombrando la casilla', () => {
    render(
      <Checkbox
        label={
          <>
            Acepto los <strong>términos y condiciones</strong>
          </>
        }
        checked={false}
        onChange={() => undefined}
      />,
    );

    expect(
      screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }),
    ).toBeInTheDocument();
  });

  it('US2/AC5 US2/AC7: con error muestra el mensaje y lo asocia a la casilla', () => {
    render(
      <Checkbox
        label="Acepto"
        checked={false}
        onChange={() => undefined}
        error="Debes aceptar los términos y condiciones"
      />,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Acepto' });
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription('Debes aceptar los términos y condiciones');
  });

  it('sin error no marca la casilla como inválida ni añade descripción', () => {
    render(<Checkbox label="Acepto" checked={false} onChange={() => undefined} />);

    const checkbox = screen.getByRole('checkbox', { name: 'Acepto' });
    expect(checkbox).not.toHaveAttribute('aria-invalid');
    expect(checkbox).not.toHaveAttribute('aria-describedby');
  });

  it('US2/AC1: acepta un ref para poder enfocarla ante un error', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox ref={ref} label="Acepto" checked={false} onChange={() => undefined} />);

    ref.current?.focus();

    expect(screen.getByRole('checkbox', { name: 'Acepto' })).toHaveFocus();
  });

  it('US2/AC7: con error no tiene violaciones de accesibilidad', async () => {
    const { container } = render(
      <Checkbox label="Acepto" checked={false} onChange={() => undefined} error="Obligatorio" />,
    );
    await expectNoA11yViolations(container);
  });
});
