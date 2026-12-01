/** Sin campos para valores del usuario: imposible incluir datos personales por construcción (FR-025). */
export type RegistrationEvent = {
  type: 'account-created' | 'validation-failed' | 'account-exists' | 'service-unavailable';
  at: string;
};

export interface RegistrationEventLogger {
  log(event: RegistrationEvent): void;
}
