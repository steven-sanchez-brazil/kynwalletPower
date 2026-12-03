# Quickstart: Registro de Usuarios KynWallet

## Prerequisites

- Node.js `>=20`, as declared by the repository's `package.json`.
- npm.
- No terms URL is needed for this demo; the label is plain text and acceptance remains required.

## Configure demo accounts

```bash
npm install
cp .env.example .env.local
```

Edit `VITE_DEMO_USERS` in `.env.local` and use only fictitious account details. The registration flow is unavailable if the demo-account configuration is missing or invalid.

## Start the application

```bash
npm run dev
```

Open the local Vite URL and navigate to `/register`.

## Manual acceptance walkthrough

1. Submit the empty form. Confirm each required field displays an inline error and no account is created.
2. Enter a one-part name, malformed email, password shorter than eight characters, mismatched confirmation, and leave terms unchecked. Confirm each corresponding validation appears.
3. Confirm the terms label is plain text without a link. Enter valid details but leave the checkbox unchecked; confirm registration remains blocked.
4. Accept terms and enter valid details. Confirm navigation to `/login` and an announced success message.
5. Sign in with the new email and password before reloading. Confirm it works in the current SPA session.
6. Attempt registration with the same email using different casing or surrounding spaces. Confirm the duplicate is rejected and the original account remains usable.
7. Choose Google and Apple. Confirm both show “Próximamente” and do not navigate externally.
8. Use browser back/forward to move between `/register` and `/login`.
9. Inspect desktop and narrow viewport layouts against the user-provided screenshot of frame `31:2`; check keyboard navigation and visible focus.
10. Submit invalid data and confirm focus moves to the first invalid field; correct a field and verify its inline error clears.
11. While a registration is in progress, verify the submit action cannot be triggered twice. Activate a social action after entering data and verify the data remains in the form.
12. Reload the page and confirm the newly registered account is no longer available, consistent with the clarified session-only behavior.

Use synthetic test data only. Do not use real credentials or personal information.

## Resultado de revisión adaptable

Verificado en navegador con `/register` a 320 × 800 y 1440 × 900: en móvil el panel de marca queda oculto, el formulario conserva 288 px de ancho y no hay desbordamiento horizontal; en escritorio se muestran ambos paneles, también sin desbordamiento. Al enviar el formulario vacío en móvil, el foco pasa al campo «Nombre completo» y se muestran errores inline.

También se verificó en el navegador la creación de una cuenta, el inicio de sesión con ella durante la misma sesión, el rechazo de un duplicado con distinta capitalización del correo y la pérdida de la cuenta después de recargar.

## Automated checks

```bash
npm run lint
npm run format
npm run typecheck
npm test
npm run build
```
