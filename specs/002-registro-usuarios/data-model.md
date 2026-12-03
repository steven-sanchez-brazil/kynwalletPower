# Data Model: Registro de Usuarios KynWallet

## Registration input

| Field | Type | Normalization / validation | Lifetime |
|---|---|---|---|
| `fullName` | string | Trim surrounding whitespace; maximum 80 characters; require at least two non-empty name parts separated by whitespace. | Used to create the account's display name. |
| `email` | string | Maximum 254 characters; trim whitespace, validate email syntax, normalize consistently for duplicate lookup and login. | Stored in the in-memory account collection. |
| `password` | string | Require 8–128 characters; do not trim or transform the password. | Stored only in the in-memory account collection for this SPA session. |
| `confirmPassword` | string | Must exactly match `password`; never store it. | Form/use-case input only. |
| `acceptedTerms` | boolean | Must be `true` before account creation. | Decision only; acceptance is not persisted in this demo. |

## Account record

The registration adapter adds the existing demo account shape to the shared in-memory collection:

```ts
type DemoAccount = {
  email: string;
  password: string;
  displayName: string;
};
```

`displayName` is the trimmed full name. Email normalization must be applied identically when registering and authenticating. New accounts are not written to browser storage or a server and are lost when the page is reloaded or the tab is closed.

## Validation results

Field validation returns errors keyed to the corresponding form field. Expected categories:

- `fullName`: required; first and last name required.
- `email`: required; invalid format.
- `password`: required; fewer than eight characters.
- `confirmPassword`: required; does not match.
- `acceptedTerms`: terms not accepted.

The registration boundary additionally returns:

- `created`: account added successfully.
- `email-already-registered`: normalized email already exists; existing account remains unchanged.
- `unavailable`: demo account configuration is unavailable and cannot accept registration.

Do not include a password or other credential in a result, log, URL, or user-facing error.

## State and transitions

The form transitions through `idle`, `invalid`, `submitting`, then one of `created`, `email-already-registered`, or `unavailable`. A `created` result navigates to `/login` and displays a one-time success notice. A rejected registration stays on `/register` and presents inline or form-level feedback without mutating an existing account.
