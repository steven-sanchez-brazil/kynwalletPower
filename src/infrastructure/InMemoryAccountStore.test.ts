import type { Account } from '@/domain/account';
import { TEST_ACCOUNT, VALID_REGISTRATION } from '@/test/fixtures';
import { InMemoryAccountStore } from './InMemoryAccountStore';

const customer = (overrides: Partial<Account> = {}): Account => ({
  email: 'nuevo@example.test',
  password: VALID_REGISTRATION.password,
  displayName: 'Cliente Nuevo',
  role: 'Cliente',
  ...overrides,
});

describe('InMemoryAccountStore (data-model.md Account.email, Account.role)', () => {
  it('US1/AC5: add guarda la cuenta y findByEmail la encuentra sin distinguir mayúsculas ni espacios', () => {
    const store = new InMemoryAccountStore([]);

    expect(store.add(customer())).toBe(true);

    expect(store.findByEmail('  NUEVO@Example.TEST ')?.displayName).toBe('Cliente Nuevo');
  });

  it('FR-010: add devuelve false si el correo ya existe (también con otras mayúsculas) y no cambia el almacén', () => {
    const store = new InMemoryAccountStore([TEST_ACCOUNT]);

    expect(
      store.add(customer({ email: ' STEVEN.LUNA@example.test ', displayName: 'Intruso' })),
    ).toBe(false);
    expect(store.findByEmail(TEST_ACCOUNT.email)?.displayName).toBe('Steven Luna');
  });

  it('FR-010: un correo registrado antes no se puede volver a agregar', () => {
    const store = new InMemoryAccountStore([]);
    store.add(customer());

    expect(store.add(customer({ displayName: 'Otro' }))).toBe(false);
  });

  it('FR-024: las cuentas de demostración se cargan con rol "Cliente"', () => {
    const store = new InMemoryAccountStore([TEST_ACCOUNT]);

    expect(store.findByEmail(TEST_ACCOUNT.email)).toEqual({ ...TEST_ACCOUNT, role: 'Cliente' });
  });

  it('FR-022: con accounts = null el almacén no está disponible', () => {
    const store = new InMemoryAccountStore(null);

    expect(store.isAvailable()).toBe(false);
    expect(new InMemoryAccountStore([]).isAvailable()).toBe(true);
  });

  it('el almacén no expone su estado interno: modificar lo devuelto no lo altera', () => {
    const store = new InMemoryAccountStore([TEST_ACCOUNT]);
    const found = store.findByEmail(TEST_ACCOUNT.email);
    if (!found) throw new Error('la cuenta debería existir');

    found.displayName = 'Alterado';

    expect(store.findByEmail(TEST_ACCOUNT.email)?.displayName).toBe('Steven Luna');
  });

  it('Edge: findByEmail devuelve undefined si no existe', () => {
    expect(new InMemoryAccountStore([]).findByEmail('nadie@example.test')).toBeUndefined();
  });
});
