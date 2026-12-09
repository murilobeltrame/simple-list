# Data Model: Email and Google Sign-in

This feature adds no application database records or Firestore schema changes. Firebase Authentication remains authoritative for account identities and sessions.

## Entities

### Account identity

- **Firebase user ID**: Stable identifier for the authenticated account. Provider linking must retain this ID so existing user-owned data remains associated with the same account.
- **Email address**: Address associated with the account, when provided by the sign-in method.
- **Email verification state**: Used only as returned by the authentication provider to apply Firebase's trusted-provider rules; the application must not mark an address verified itself.
- **Linked sign-in methods**: Email/password and/or Google. Methods linked to one account resolve to the same Firebase user ID.
- **Credential handling**: Passwords and OAuth credentials are never stored in application data, logs, snack-bar messages, or persistent browser storage.

### Sign-in attempt

- **Method**: Email/password or Google.
- **Email input**: Required and must pass the existing email-format validation. Kept only in transient form state during the attempt.
- **Password input**: Required for email/password sign-in; do not apply a new minimum length to existing credentials. Password setup uses the current registration minimum of six characters. Keep the value only as long as needed for the authentication call.
- **Transient state**: Idle, validating, awaiting provider, awaiting existing-account confirmation, awaiting password setup, succeeded, failed, or cancelled.
- **Pending Google credential**: Exists only in memory while an account collision is resolved. It is cleared on completion, cancellation, or failure; after a full redirect, it is reconstructed from Firebase's returned error result.
- **Outcome**: Successful authentication, retryable failure, or user cancellation. A password-link failure after successful Google authentication does not invalidate the Google session.

### Authenticated session

- **Identity**: Current Firebase user and its stable user ID.
- **Lifecycle**: Unauthenticated -> authenticating -> authenticated after confirmed success; an account-link fallback can authenticate the existing email/password user before adding Google. A successful Google session remains authenticated if optional password restoration fails.
- **Navigation**: A confirmed successful sign-in routes to `/`. Failed authentication remains on `/login`.

## Validation and Invariants

- Email input is required and must pass the existing email-format validation pattern.
- Password is required for email sign-in. Do not apply a new minimum length to sign-in because existing credentials must remain usable; password setup follows the current registration minimum of six characters.
- Linking requires an authenticated account or Firebase's trusted automatic-link behavior. A matching email alone must never be treated as proof of ownership.
- Provider linking must preserve the Firebase user ID. Cross-user account or Firestore data merging is not part of this feature.
- Error and diagnostic data must use safe categories and must not contain passwords, tokens, pending credentials, or raw provider messages.
