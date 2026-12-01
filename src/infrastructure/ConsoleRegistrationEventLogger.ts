import type {
  RegistrationEvent,
  RegistrationEventLogger,
} from '@/application/ports/RegistrationEventLogger';

/** Escribe un registro JSON de una línea con solo `type` y `at` (FR-025, Constitución 8.7). */
export class ConsoleRegistrationEventLogger implements RegistrationEventLogger {
  log(event: RegistrationEvent): void {
    try {
      // Se copian solo los campos permitidos: cualquier otra propiedad se descarta.
      console.info(JSON.stringify({ type: event.type, at: event.at }));
    } catch {
      // El registro nunca debe romper el flujo de registro (L1).
    }
  }
}
