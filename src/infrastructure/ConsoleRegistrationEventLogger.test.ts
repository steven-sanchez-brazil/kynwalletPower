import { registrationEventLoggerContract } from '@/test/contracts/registrationEventLoggerContract';
import { ConsoleRegistrationEventLogger } from './ConsoleRegistrationEventLogger';

describe('ConsoleRegistrationEventLogger', () => {
  registrationEventLoggerContract(() => new ConsoleRegistrationEventLogger());
});
