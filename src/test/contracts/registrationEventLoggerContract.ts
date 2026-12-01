import type { RegistrationEventLogger } from '@/application/ports/RegistrationEventLogger';

/** Comportamiento obligatorio de todo RegistrationEventLogger (contracts/registration-gateway.md, L1–L3). */
export function registrationEventLoggerContract(create: () => RegistrationEventLogger) {
  describe('contrato RegistrationEventLogger', () => {
    const event = { type: 'account-created', at: '2026-12-01T12:00:00.000Z' } as const;

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('L2 FR-025: emite una línea JSON con exactamente `type` y `at`', () => {
      const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);

      create().log(event);

      expect(info).toHaveBeenCalledOnce();
      const line = String(info.mock.calls[0]?.[0]);
      expect(line).not.toContain('\n');
      expect(JSON.parse(line)).toEqual(event);
      expect(Object.keys(JSON.parse(line) as object).sort()).toEqual(['at', 'type']);
    });

    it('L3 FR-014 [8.7]: no añade campos con valores ingresados por el usuario', () => {
      const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
      const polluted = { ...event, email: 'secreto@example.test', password: 'clave-secreta' };

      create().log(polluted);

      const line = String(info.mock.calls[0]?.[0]);
      expect(line).not.toContain('secreto@example.test');
      expect(line).not.toContain('clave-secreta');
    });

    it('L1 [5.5]: si la salida lanza, log no lanza', () => {
      vi.spyOn(console, 'info').mockImplementation(() => {
        throw new Error('consola rota');
      });

      expect(() => create().log(event)).not.toThrow();
    });
  });
}
