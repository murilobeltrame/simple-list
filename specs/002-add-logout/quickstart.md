# Quickstart: Logout Validation

This guide applies after implementation. See [the UI contract](./contracts/logout.md) and [state model](./data-model.md).

## Prerequisites

- Node.js and npm versions supported by the Angular application; use the existing dependencies.
- Firebase CLI and Java for the local Auth emulator, following [application setup](../../application/README.md).
- For manual emulator testing only, temporarily set `useAuthEmulator` to `true` in `application/src/environments/environment.ts`; verify the application selects the demo project and connects to `127.0.0.1:9099`. Restore the original setting after testing. Never use production credentials or create production test accounts.
- The existing login page does not provide sign-in. Registration creates a signed-in emulator account; same-account reauthentication for data-retention validation requires an emulator-backed test harness, not a new sign-in UI.

## Automated checks

From `application/` after implementing the tests:

```sh
npm test -- --watch=false
npm run build
```

Confirm the new home component, route/auth integration, error/retry, duplicate-activation, and AXE tests actually run and pass. Use the Auth emulator for real-session integration where configured; mocked tests alone do not verify session persistence. Record skipped or unavailable checks.

## Emulator and browser checks

1. From the repository root, start the emulator: `firebase emulators:start --only auth --project demo-simple-list`. In another terminal, run `cd application && npm start`. Verify the app is connected to the demo emulator.
2. Open `/login`, choose registration, and create an unused emulator-only account. On home, verify a labeled logout action is in a Material top bar.
3. Select logout. Verify `/login` appears and the same session cannot see signed-in home content through back navigation, refresh, or direct entry of `/`. Also verify direct home entry without a session routes to login.
4. Test external session loss, repeated activation while sign-out is pending, and an injected sign-out failure with an active session. Confirm one attempt, understandable error feedback and retry. Inject a navigation failure separately and verify signed-in content remains hidden and navigation can be retried.
5. With an emulator-backed test harness, authenticate the same test account again and verify the account and any fixture data remain unchanged. The existing page cannot perform this reauthentication itself.
6. At narrow (320 CSS pixels) and wide (1280 CSS pixels) viewports, verify no horizontal overflow, visible controls, and usable spacing. Complete logout and failure recovery with keyboard only and inspect focus, accessible announcements, contrast and screen-reader output. Confirm automated AXE tests pass; manual checks complement them.
7. Measure the button-to-login time over successful attempts under normal connectivity; at least 95% must finish within 5 seconds. In a representative usability exercise, at least 90% of signed-in participants must complete logout on their first attempt without assistance. Record sample size, outcomes, and any unperformed checks.

Stop the emulator and application after validation, restore the original emulator configuration, and remove temporary test controls.
