# Registration UI Contract

## Routes and navigation

- `/register` renders the registration screen.
- `/login` renders the existing login screen.
- The login screen's registration action navigates to `/register`.
- Successful registration navigates to `/login` without a full-page reload and presents a success message announced to assistive technology.
- Browser back and forward navigation between these screens must work.

## Form

Present fields in this order: full name, email, password, password confirmation, and terms acceptance. Every control has an accessible label. Full name is limited to 80 characters and contains first and last name; email is limited to 254 characters; password is 8–128 characters and is not trimmed. Invalid fields show inline text associated to the corresponding control; errors cover empty values, invalid email, password length, mismatched confirmation, and missing terms acceptance. Correcting a field clears its error.

The form must not create an account unless every field is valid and terms are accepted. On invalid submission, focus the first invalid control. While registration is in progress, disable repeated submissions and show a loading state. Duplicate normalized email is rejected inline at the email field without replacing the existing account. If registration is unavailable due to demo configuration, show a clear error and do not show success.

## Integrations and terms

- Google and Apple actions show a visible “Próximamente” notice, preserve entered form data, and do not start an external flow.
- In this demo, render the terms-and-conditions text without a link. Do not use a placeholder URL; add the official KynWallet URL in a future update. Acceptance remains required.
- Passwords are hidden by default and must not appear in success/error messages.

## Layout and accessibility

- Desktop follows the split brand/form layout of the supplied screenshot for Figma frame `31:2`.
- Narrow screens prioritize a form-only layout and remain usable without horizontal scrolling.
- Preserve visible keyboard focus, logical tab order, semantic labels, inline error associations, and status announcements.
- Run the existing axe-core accessibility checks for the registration and post-registration login states.
