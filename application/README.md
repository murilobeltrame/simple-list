# Simple List Application

Angular 21 application with Firebase Authentication and web Crashlytics preview integration.

## Prerequisites

- Node.js 24.15.0 or another version supported by Angular 21
- npm 11.12.1
- Java for the Firebase Auth emulator
- Firebase CLI 15.35.0 or later

## Development

Start the normal application server:

```bash
npm start
```

Open `http://localhost:4200/login`.

## Sign-in options

The login page supports email/password and Google sign-in. Google sign-in opens a popup and falls
back to redirect when the browser blocks popups. If Firebase requires account ownership
confirmation, the user must sign in with the existing password before Google can be linked.
When Google sign-in succeeds but the account has no password provider, the page offers password
setup; skipping or failing setup preserves the Google session and continues to home.

Google sign-in requires the provider to be enabled and the deployed application's domains to be
authorized in Firebase Authentication. Confirm the one-account-per-email policy and provider
trust behavior only in an authorized non-production Firebase project before release. This
repository does not change Firebase provider settings.

## Safe Auth emulator testing

The emulator is disabled by default. Set `environment.useAuthEmulator` to `true` only for explicit local testing. It also selects the `demo-simple-list` demo project and connects Auth to `http://127.0.0.1:9099`.

From the repository root:

```bash
firebase emulators:start --only auth --project demo-simple-list
```

In another terminal:

```bash
cd application
npm start
```

Open `/login`, use `/register`, and submit unused test credentials. The emulator account and signed-in home state can be verified locally.
The Auth emulator integration spec is opt-in with this setting and uses synthetic accounts. Google
provider behavior may vary by emulator version; service tests cover collision recovery and
same-account linking. Do not use production or real-user accounts for sign-in validation.

## Tests and build

```bash
cd application
npm test -- --watch=false
npm run build
```

The test command includes registration success, route, failure, privacy, and AXE accessibility specs.

Home session and logout behavior has focused component and AXE tests:

```bash
cd application
npm test -- --watch=false
```

The home page hides protected content until Firebase Authentication confirms a session. A confirmed signed-in session shows a responsive Material toolbar with a native **Log out** action. Sign-out is guarded against repeated activation, reports retryable active-session failures, and routes confirmed signed-out entries to `/login`. Router failures are reported separately and can be retried.

An Auth emulator logout integration harness has not yet been implemented. For manual testing, the emulator setup above uses `demo-simple-list` at `127.0.0.1:9099`. The login page supports email/password and Google sign-in; use synthetic accounts for reauthentication checks.

## Crashlytics preview status

`@firebase/crashlytics` 0.2.0 is installed and the Angular provider initializes against the existing Firebase app. Crashlytics for web is a preview and requires owner/Editor access, Blaze billing, telemetry API setup, and a separately authorized test project. Do not enable billing or APIs without authorization.

Reporting uses synthetic, allowlisted category errors. It does not include submitted emails, passwords, tokens, raw provider messages, or request payloads. `recordError` is independent of the visible snack bar and may batch, sample, or fail delivery.

Firebase and `@firebase/app` are pinned together so AngularFire and Crashlytics use the same Firebase app registry. When upgrading Firebase, align the `@firebase/app` version with the one required by Firebase and check `npm ls firebase @firebase/app @firebase/crashlytics`.

## Release status

- Logout implementation: focused component and AXE specs pass (17 tests total); production build passes with an initial-bundle budget warning. Route/auth integration coverage remains incomplete.
- Logout emulator/browser/manual status: emulator integration has not been implemented or run; responsive, keyboard-only, screen-reader, timing, and representative-user checks remain unperformed.
- Live dashboard delivery: blocked until an authorized Blaze test project is available.
- Screen-reader, keyboard, contrast, and viewport validation: automated AXE tests execute locally; manual validation remains required.
- Representative-user timing and next-action checks: not started because no participants are available in this implementation environment.
