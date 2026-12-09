# Quickstart: Create Account Validation

This guide applies after implementation. See [the contract](./contracts/registration.md) and [data model](./data-model.md) for expected behavior.

## Prerequisites

- Install a Node.js version supported by the Angular CLI and have `npm` available. This planning environment did not expose `node` or `npm` on `PATH`.
- Install the project dependencies after the planned manifest changes: `cd application && npm install`.
- Install Firebase CLI 15.35.0 or later and Java as required by the Auth emulator.
- Use a Firebase demo project and explicitly connect the application's Auth instance to `http://127.0.0.1:9099` in the implemented emulator-only configuration before testing. Verify the app is using the demo project and emulator; do not submit test credentials to production.
- For actual Crashlytics verification, use a separate owner-authorized Firebase web test project on Blaze, enable email/password auth, and set up web Crashlytics using the [official instructions](https://firebase.google.com/docs/crashlytics/web/get-started). Confirm compatible installed SDK and 100% sampling. Do not enable billing or project APIs without authorization.

## Automated checks

From `application/`:

```sh
npm test -- --watch=false
npm run build
```

Run the implemented AXE tests as part of the test command; verify they run rather than being skipped. Run the implemented Auth emulator integration suite with the demo project and emulator running. The implementation must document the exact test selector and safe emulator configuration in `application/README.md`.

## Auth integration and UI checks

1. From the repository root, start the Auth emulator: `firebase emulators:start --only auth --project demo-simple-list`. In another terminal, start the app with `cd application && npm start`, using its implemented emulator-only configuration.
2. Open `/login`, navigate to `/register`, and submit an unused test email and accepted password. Verify the emulator contains the new account, the app reaches `/`, and home shows authenticated state.
3. Try blank fields and a malformed email. Verify an accessible correction toast, no Auth request, and the ability to retry. Try a previously used email, a rejected password, and a simulated network failure; verify a friendly toast and no false success redirect. A provider may intentionally return a generic reason.
4. Hold one registration request pending and submit again; verify there is only one request and that a failed attempt can be retried.
5. Check the flow with keyboard only and a screen reader at narrow and wide viewport sizes. Run the automated AXE suite and confirm no violations.

## Crashlytics live verification

In the authorized test project, exercise validation and service-rejected submissions and a controlled connectivity failure. With reporting connectivity restored and 100% sampling, check that each test event arrives in the web app's Crashlytics dashboard with its category and no submitted email, password, token, or raw provider message. Verify reporting outages do not block the toast or retry and are surfaced locally without sensitive data. Crashlytics batches reports and may take several minutes; an Auth emulator alone does not validate this integration.

After testing, remove any temporary test controls and test accounts according to the test project's procedures.
