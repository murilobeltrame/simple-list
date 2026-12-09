# Data Model: Create Account

## Account

| Field | Ownership and validation |
|-------|--------------------------|
| Email | Required; locally validate address format; Firebase enforces account policy and uniqueness. |
| Password | Required; Firebase enforces its configured password policy. Transient form input only; never record it in app storage, diagnostics, or user-facing messages. |
| Firebase user identifier | Issued by Firebase after successful creation; used to identify authenticated state, not included in registration diagnostics. |

Firebase Auth owns the account; no Firestore profile is created.

## Registration attempt

| Field | Description |
|-------|-------------|
| State | `editing`, `submitting`, `succeeded`, or `failed`; transient UI state. |
| Failure category | An allowlisted `validation`, `authentication`, `connectivity`, or `unexpected` category; no raw exception or input values. |

Transitions: `editing -> failed` on local validation; `editing/failed -> submitting` for a valid submission; `submitting -> succeeded` only on confirmed account creation; `submitting -> failed` on rejection or network error. A new submission is blocked in `submitting`, and permitted after `failed`. An ambiguous network failure does not establish whether the remote account was created; it must not be presented as success.

## Signed-in session

Firebase Auth maintains session state for the newly created user. The home view reflects authenticated state after initialization and must not claim that a visitor is signed in before it is known. Diagnostic reporting is independent of the session and must never include tokens, credentials, or submitted email addresses.
