/** Rol de una cuenta. Hoy solo existe "Cliente"; lo asigna el sistema, nunca el formulario. */
export type UserRole = 'Cliente';

export type Account = {
  email: string;
  password: string;
  displayName: string;
  role: UserRole;
};
