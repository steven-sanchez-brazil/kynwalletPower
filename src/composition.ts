import { createAuthenticate, type Authenticate } from '@/application/authenticate';
import { createRegisterUser, type RegisterUser } from '@/application/registerUser';
import { ConsoleRegistrationEventLogger } from '@/infrastructure/ConsoleRegistrationEventLogger';
import { InMemoryAccountStore } from '@/infrastructure/InMemoryAccountStore';
import { InMemoryAuthGateway } from '@/infrastructure/InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from '@/infrastructure/InMemoryRegistrationGateway';
import { loadDemoAccounts } from '@/infrastructure/loadDemoAccounts';

type CompositionOptions = {
  demoUsers: string | undefined;
  delayMs?: number;
};

/**
 * Raíz de composición: único lugar que conoce las implementaciones concretas (Constitución 2.5).
 * Login y registro comparten el mismo almacén para que una cuenta nueva pueda iniciar sesión (FR-013).
 */
export function createComposition({ demoUsers, delayMs }: CompositionOptions): {
  authenticate: Authenticate;
  registerUser: RegisterUser;
} {
  const store = new InMemoryAccountStore(loadDemoAccounts(demoUsers));
  const options = { delayMs };
  return {
    authenticate: createAuthenticate(new InMemoryAuthGateway(store, options)),
    registerUser: createRegisterUser({
      gateway: new InMemoryRegistrationGateway(store, options),
      logger: new ConsoleRegistrationEventLogger(),
      now: () => new Date(),
    }),
  };
}
