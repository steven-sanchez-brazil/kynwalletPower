import { TEST_ACCOUNT, VALID_REGISTRATION } from '@/test/fixtures';
import { createComposition } from './composition';

const DEMO_USERS = JSON.stringify([
  { email: TEST_ACCOUNT.email, password: TEST_ACCOUNT.password, displayName: 'Steven Luna' },
]);

describe('composición (src/composition.ts)', () => {
  beforeEach(() => {
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('FR-013: login y registro comparten el mismo almacén (cuenta registrada puede iniciar sesión)', async () => {
    const { registerUser, authenticate } = createComposition({ demoUsers: DEMO_USERS, delayMs: 0 });

    expect(await registerUser(VALID_REGISTRATION)).toEqual({ kind: 'success' });

    expect(
      await authenticate({
        email: VALID_REGISTRATION.email,
        password: VALID_REGISTRATION.password,
      }),
    ).toEqual({ kind: 'success', displayName: 'Diego Martínez' });
  });

  it('FR-010: el correo de una cuenta de demostración se rechaza', async () => {
    const { registerUser } = createComposition({ demoUsers: DEMO_USERS, delayMs: 0 });

    const result = await registerUser({ ...VALID_REGISTRATION, email: TEST_ACCOUNT.email });

    expect(result).toEqual({ kind: 'rejected' });
  });

  it('FR-011: la espera simulada por defecto es exactamente 1000 ms', async () => {
    vi.useFakeTimers();
    const { registerUser } = createComposition({ demoUsers: DEMO_USERS });
    const onResolve = vi.fn();
    void registerUser(VALID_REGISTRATION).then(onResolve);

    await vi.advanceTimersByTimeAsync(999);
    expect(onResolve).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onResolve).toHaveBeenCalledOnce();
  });

  it('Edge FR-022: sin VITE_DEMO_USERS válida el registro y el login responden unavailable', async () => {
    const { registerUser, authenticate } = createComposition({ demoUsers: undefined, delayMs: 0 });

    expect(await registerUser(VALID_REGISTRATION)).toEqual({ kind: 'unavailable' });
    expect(await authenticate({ email: 'a@b.co', password: 'whatever1' })).toEqual({
      kind: 'unavailable',
    });
  });

  it('FR-025 FR-014: cada intento escribe un evento JSON con solo type y at', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const { registerUser } = createComposition({ demoUsers: DEMO_USERS, delayMs: 0 });

    await registerUser(VALID_REGISTRATION);

    expect(info).toHaveBeenCalledOnce();
    const logged = String(info.mock.calls[0]?.[0]);
    expect(Object.keys(JSON.parse(logged) as object).sort()).toEqual(['at', 'type']);
    expect(logged).not.toContain(VALID_REGISTRATION.email);
    expect(logged).not.toContain(VALID_REGISTRATION.password);
  });
});
