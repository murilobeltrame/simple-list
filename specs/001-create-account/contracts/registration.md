# Registration UI and Integration Contract

## User-facing routes

| Route | Contract |
|-------|----------|
| `/login` | Provides an accessible create-account link; this project currently has no login page, so this is a minimal entry surface, not a promise of full sign-in functionality. |
| `/register` | Provides labeled email and password fields and a submit action; retains the visitor on failure. |
| `/` | Home; indicates signed-in state once Auth initialization resolves. An unauthenticated visitor must not be presented as signed in. |

The root router outlet renders these views. The form must be usable by keyboard and screen reader and fit narrow and wide viewports.

## Registration operation

**Input**: Email and password from the form. Reject missing values and malformed email locally.

**Success**: Firebase Auth confirms the new account and returns its authenticated user; navigate to `/` and display signed-in state.

**Failure**: Show an accessible friendly snack bar without echoing credentials. Keep the form and allow correction or retry. Map available known codes to actionable messages; use a generic safe message when Firebase withholds a specific reason. Do not claim success after a network interruption.

**Concurrency**: At most one registration request may be in flight per form; re-enable submission after failure.

## Diagnostic reporting

For each rejected submission, report a synthetic handled error and allowlisted category (`validation`, `authentication`, `connectivity`, or `unexpected`) to Firebase Crashlytics. Do not include an email address, password, token, raw provider message, or request payload in the exception, metadata, or fallback logs. Inspect automatic instrumentation and global error handling for the same privacy boundary.

Call reporting independently of the snack bar and retry. A reporting failure must surface through a sanitized local error mechanism; it must not prevent the visitor's error feedback. `recordError` may queue or sample events; actual delivery is verified separately in an online configured test project.
