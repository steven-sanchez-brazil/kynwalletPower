import type { RegisterResult } from '@/application/registerUser';
import type { RegistrationData } from '@/domain/registration';

/** Caso de uso `registerUser` falso, controlable desde las pruebas de UI. */
export function createRegisterStub(result: RegisterResult | Error = { kind: 'success' }) {
  let resolvePending: (() => void) | null = null;
  let deferred = false;
  const fn = vi.fn<(data: RegistrationData) => Promise<RegisterResult>>(
    () =>
      new Promise<RegisterResult>((resolve, reject) => {
        const settle = () => (result instanceof Error ? reject(result) : resolve(result));
        if (deferred) resolvePending = settle;
        else settle();
      }),
  );
  return {
    registerUser: fn,
    /** Las siguientes llamadas quedan pendientes hasta llamar a release(). */
    defer() {
      deferred = true;
    },
    release() {
      resolvePending?.();
    },
  };
}
