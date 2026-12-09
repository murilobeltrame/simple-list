# Implementation Plan: Email and Google Sign-in

**Branch**: `feature/logout-from-home` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from [spec.md](./spec.md) and user direction to use the current Angular Material implementation and Firebase Auth integration.

## Summary

Extend the existing login page with email-and-password and Google sign-in using the application's Angular Material, AngularFire, and Firebase Auth patterns. Preserve one account and its existing data when providers can be linked; follow Firebase's account-ownership checks for provider collisions, and offer password setup if a returning Google session no longer has an email/password provider.

## Technical Context

**Language/Version**: TypeScript ~5.9.2; Angular 21.2 standalone components.

**Primary Dependencies**: Existing Angular Material 21.2, Angular Router, Reactive Forms, AngularFire 21, Firebase 12.19.0, RxJS, and Vitest/jsdom; no new dependencies planned.

**Storage**: Firebase Authentication maintains provider identities and the authenticated user ID. No new application data schema or credential storage; linked methods must resolve to the same user ID.

**Testing**: Angular unit-test builder with Vitest and jsdom; focused component/service tests, Firebase Auth emulator checks where its provider behavior is representative, existing AXE coverage, and a production build.

**Target Platform**: Responsive web application in supported desktop and mobile browsers.

**Project Type**: Angular web application.

**Performance Goals**: Successful email and Google sign-in reaches home within 5 seconds after all required authentication steps under normal connectivity; at least 90% of representative returning users identify and complete their preferred method without assistance.

**Constraints**: WCAG AA; keyboard and assistive-technology operation; use existing Angular Material and Firebase Auth setup; never log raw credentials or provider errors; preserve the Firebase user ID and data when linking providers; require authentication of the existing account if Firebase does not permit automatic linking.

**Scale/Scope**: One login page, two sign-in methods, provider collision recovery, and password-method restoration when needed; no account deletion, password recovery, Firestore schema change, or cross-account data merge.

## Constitution Check

*GATE: evaluated before Phase 0 research and re-evaluated after Phase 1 design.*

| Principle | Design and validation | Result |
|-----------|-----------------------|--------|
| I. Angular and TypeScript Engineering | Extend the existing standalone OnPush login component; use injected dependencies, signals, strict types, and the Reactive Forms pattern already used by registration. | Pass |
| II. Firebase Security and Data Integrity | Use the configured Auth instance and Firebase-supported linking only after required identity proof; keep credentials out of storage, logs, and messages; do not merge separate user IDs or bypass provider trust rules. | Pass |
| III. Test-First Quality Gates | Add focused validation, sign-in, collision, recovery, cancellation, and retry tests before implementation is complete; run tests and build. | Pass |
| IV. Accessible, Responsive User Experience | Reuse semantic Material form fields and buttons; provide keyboard-operable provider controls and accessible pending/error feedback; validate AXE and narrow/wide layouts. | Pass |
| V. Simplicity and Change Discipline | Keep auth orchestration in a focused login service and presentation in the existing login component; add no package or Firestore schema. | Pass |

**Post-design gate**: Pass; no constitutional exception is required. Authentication provider settings and actual external-service behavior must be verified in an authorized test project before release.

## Project Structure

### Documentation (this feature)

```text
specs/003-email-google-login/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── login.md
└── tasks.md             # Later /speckit-tasks output
```

### Source Code (repository root)

```text
application/
├── src/app/
│   ├── login/
│   │   ├── login.component.ts
│   │   ├── login.component.html
│   │   ├── login.component.css
│   │   ├── login.service.ts
│   │   ├── login.component.spec.ts
│   │   ├── login.service.spec.ts
│   │   └── login.auth-emulator.integration.spec.ts
│   ├── registration/      # Existing email/password policy and UI patterns
│   └── home/              # Existing authenticated destination
├── src/environments/environment.ts
├── angular.json
└── package.json
```

**Structure Decision**: Keep the login UI in its existing feature folder and add one focused `LoginService` for Firebase sign-in/link operations. The component owns reactive form state, pending/error feedback, and navigation; no shared auth abstraction is needed for this feature.

## Design and Execution Outline

1. Add failing tests for email validation, accepted and rejected credentials, duplicate submission, Google success and cancellation, provider collision, password-confirmed linking, missing-password restoration, safe error messages, and navigation.
2. Extend the existing login component with labeled Material email/password controls and a distinct Google button. Use required/email validation for login; do not impose registration's minimum-password length when signing in to existing accounts. Use a minimum length when asking a user to set a new password, matching current registration policy.
3. Implement a focused service on the existing injected `Auth` instance. Use Firebase email/password sign-in and Google provider sign-in. Handle Firebase's automatic trusted-provider linking, and on `account-exists-with-different-credential`, retain the pending Google credential in memory while the user signs into the existing email/password account, then link it. Clear pending credentials on completion, cancellation, or error.
4. After a successful returning Google sign-in, check the linked provider methods. If email/password is absent, offer a password-setting step that links a new password to the same authenticated user. If password setup fails or is cancelled, preserve the successful Google session, route to home, and clearly state that password sign-in was not restored.
5. Map authentication failures to concise user-safe messages using the existing Material snack-bar pattern. Treat user cancellation as cancellation, not as an authentication failure. Never show raw provider errors or credentials. Do not merge accounts if the Google credential is already attached to another user ID.
6. Run focused unit/component tests, the Auth emulator checks, AXE/accessibility checks, the complete application test command, and the production build. Use a dedicated demo/test Firebase project for provider-trust behavior; do not test against real user accounts.

## Complexity Tracking

No constitutional violations or complexity exceptions are required.
