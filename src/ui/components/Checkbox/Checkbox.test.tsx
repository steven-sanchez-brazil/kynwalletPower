import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { Button } from '../Button/Button';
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
});

function WithLink({ error, onLink = () => {} }: { error?: string; onLink?: () => void }) {
  const [checked, setChecked] = useState(false);
  return (
    <Checkbox
      label={
        <>
          Acepto los{' '}
          <Button
            variant="link"
            onClick={(event) => {
              event.preventDefault();
              onLink();
            }}
          >
            términos y condiciones
          </Button>
        </>
      }
      checked={checked}
      onChange={setChecked}
      error={error}
    />
  );
}

describe('Checkbox · etiqueta enriquecida y error (FR-007, FR-008)', () => {
  it('US6-2: el nombre accesible es el texto completo y el enlace no cambia la casilla', async () => {
    const onLink = vi.fn();
    render(<WithLink onLink={onLink} />);
    const checkbox = screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' });
    await userEvent.click(screen.getByRole('button', { name: 'términos y condiciones' }));
    expect(onLink).toHaveBeenCalledOnce();
    expect(checkbox).not.toBeChecked();
  });

  it('US6-2: el texto "Acepto los" sí alterna la casilla', async () => {
    render(<WithLink />);
    await userEvent.click(screen.getByText('Acepto los'));
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('US2-9: con error, la casilla es inválida y el mensaje la describe', () => {
    render(<WithLink error="Debes aceptar los términos y condiciones" />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription('Debes aceptar los términos y condiciones');
    expect(screen.getByText('Debes aceptar los términos y condiciones')).toBeVisible();
  });

  it('FR-009, FR-008: expone el input mediante ref y notifica onBlur al salir', async () => {
    const ref = createRef<HTMLInputElement>();
    const onBlur = vi.fn();
    render(
      <>
        <Checkbox label="Acepto" checked={false} onChange={() => {}} onBlur={onBlur} ref={ref} />
        <button type="button">siguiente</button>
      </>,
    );
    expect(ref.current).toBe(screen.getByRole('checkbox'));
    await userEvent.tab();
    expect(ref.current).toHaveFocus();
    await userEvent.tab();
    expect(onBlur).toHaveBeenCalledOnce();
  });

  it('sin error no declara aria-invalid ni descripción', () => {
    render(<WithLink />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toHaveAttribute('aria-invalid');
    expect(checkbox).not.toHaveAttribute('aria-describedby');
  });

  it('FR-021: sin violaciones de accesibilidad, con y sin error', async () => {
    const { container, rerender } = render(<WithLink />);
    await expectNoA11yViolations(container);
    rerender(<WithLink error="Debes aceptar los términos y condiciones" />);
    await expectNoA11yViolations(container);
  });
});
