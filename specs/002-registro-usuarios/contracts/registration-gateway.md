# Registration Gateway Contract

## Port

The application depends on a registration port that accepts a validated account candidate and returns a discriminated outcome. The port must not expose storage details or return credentials.

Conceptual signature:

```ts
register(account: DemoAccount): Promise<
  | { kind: "created" }
  | { kind: "email-already-registered" }
  | { kind: "unavailable" }
>
```

The exact repository naming and result type should follow existing TypeScript conventions.

## Behavior

1. The application validates all fields and terms acceptance before invoking the port.
2. The adapter normalizes the email using the same rule as authentication.
3. A normalized duplicate returns `email-already-registered`; the existing account is not changed.
4. If demo account configuration is unavailable, return `unavailable`; do not fabricate success.
5. On success, append the new account to the same in-memory collection used by authentication.
6. Do not persist, log, or return passwords.
7. After successful registration, authentication using the new normalized email and password succeeds until reload or tab close.

There is no HTTP endpoint, database schema, or third-party authentication contract in this feature.
