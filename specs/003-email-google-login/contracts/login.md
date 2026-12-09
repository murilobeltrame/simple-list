# UI and Authentication Contract: Login

## Login page

- `/login` presents clearly labeled email/password and Google sign-in options, plus the existing account-creation link.
- Email sign-in uses a labeled email input and password input. Required or malformed values receive field-level feedback; rejected credentials receive an understandable, retryable message.
- A successful sign-in routes to `/`. The page does not claim success or expose signed-in content before authentication is confirmed.
- While an attempt is pending, communicate progress and prevent duplicate submissions. Google cancellation returns to or stays on `/login` without reporting a completed failure.

## Google account linking

- A successful Google sign-in uses the same account and saved data when Firebase links the providers to one Firebase user ID.
- If Firebase reports that the email belongs to an account using another sign-in method, ask the user to authenticate with that existing email/password account before linking. Do not link based on email matching alone.
- If a returning Google sign-in leaves the account without an email/password method, offer a password setup step to link a new password to that same authenticated account.
- If password linking fails or is cancelled after Google authentication succeeded, preserve Google access, route to home, and state that password sign-in was not restored.
- If a credential is already linked to a different account, do not merge identities or saved data. Show a safe message and allow the user to retry with the intended account.

## Errors, accessibility, and privacy

- Authentication failures remain on the login page and allow retry. Password-linking failures after a successful Google sign-in do not revoke the Google session.
- Use semantic Material form controls and buttons, visible field labels, keyboard operation, and accessible status/error feedback. Meet WCAG AA at narrow and wide viewport sizes.
- Never display or report raw provider errors, passwords, OAuth tokens, or pending credentials. User cancellation is not a failure.

There is no new HTTP endpoint, public server interface, or persistent application data schema.
