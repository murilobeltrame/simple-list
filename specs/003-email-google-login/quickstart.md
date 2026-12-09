# Quickstart: Email and Google Sign-in

## Prerequisites

- Node.js and npm versions supported by Angular 21.
- Firebase CLI and Java for the Firebase Auth emulator.
- Use only synthetic accounts in the local emulator or an authorized non-production Firebase project.

## Automated validation

From `application/`, run the existing test suite and production build:

```bash
npm test -- --watch=false
npm run build
```

Focused login specs must cover email validation and sign-in outcomes, duplicate submission, Google cancellation and failure, account-link collision recovery, missing-password setup, safe errors, and navigation. AXE tests must verify the login form and its status feedback.

## Local Auth emulator exercise

1. In `application/src/environments/environment.ts`, enable `useAuthEmulator` for local testing only. The app config selects the demo project and connects to `http://127.0.0.1:9099`.
2. From the repository root, start the emulator:

   ```bash
   firebase emulators:start --only auth --project demo-simple-list
   ```

3. In a second terminal, start the application:

   ```bash
   cd application
   npm start
   ```

4. Open `http://localhost:4200/login`. Create a synthetic email/password account through `/register`, then return to login and verify:
   - valid email/password reaches `/`;
   - malformed or rejected credentials remain on `/login` with safe feedback;
   - repeated activation does not create concurrent attempts;
   - Google sign-in, cancellation, and retry behave as documented.
5. Where the emulator supports the provider scenario, test a Google identity matching a test email/password account. Verify that linked methods keep the same user ID and that an account-linking failure does not merge separate users.
6. Test keyboard-only operation and narrow/wide viewports. Do not count manual usability timing or provider-trust behavior as passed unless those checks were actually run.

Firebase Auth emulator behavior may not reproduce all real trusted-provider rules. Validate automatic linking, unverified-password handling, and collision recovery with service-level tests and, before release, an authorized non-production Firebase project configured with Google sign-in and one account per email. Never use real user accounts for these checks.

## Implementation validation record

- The full application test suite passed: 37 tests passed; the two opt-in emulator integration cases were skipped with the default emulator setting disabled.
- The production build passed with the existing initial-bundle budget warning (814.42 kB raw against a 500 kB warning threshold).
- The email Auth-emulator integration scenario passed with a synthetic account when run against the `demo-simple-list` emulator. The synthetic Google-credential linking scenario was skipped because the emulator rejected the synthetic credential; no Google identity was created or merged.
- The emulator setting was restored to `false` after the opt-in check.
- Interactive browser flows, keyboard-only and viewport checks, and trusted-provider settings were not validated. No approved non-production Firebase project was available; verify Google provider enablement, authorized domains, and one-account-per-email before release.
