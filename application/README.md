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

## Tests and build

```bash
cd application
npm test -- --watch=false
npm run build
```

The test command includes registration success, route, failure, privacy, and AXE accessibility specs.

## Crashlytics preview status

`@firebase/crashlytics` 0.2.0 is installed and the Angular provider initializes against the existing Firebase app. Crashlytics for web is a preview and requires owner/Editor access, Blaze billing, telemetry API setup, and a separately authorized test project. Do not enable billing or APIs without authorization.

Reporting uses synthetic, allowlisted category errors. It does not include submitted emails, passwords, tokens, raw provider messages, or request payloads. `recordError` is independent of the visible snack bar and may batch, sample, or fail delivery.

Firebase and `@firebase/app` are pinned together so AngularFire and Crashlytics use the same Firebase app registry. When upgrading Firebase, align the `@firebase/app` version with the one required by Firebase and check `npm ls firebase @firebase/app @firebase/crashlytics`.

## Release status

- Live dashboard delivery: blocked until an authorized Blaze test project is available.
- Screen-reader, keyboard, contrast, and viewport validation: automated AXE tests execute locally; manual validation remains required.
- Representative-user timing and next-action checks: not started because no participants are available in this implementation environment.
