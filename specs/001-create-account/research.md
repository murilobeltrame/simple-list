# Research: Create Account

## Registration and authentication state

**Decision**: Use the existing AngularFire-provided Firebase Auth instance and `createUserWithEmailAndPassword`. On success, use the resulting signed-in state and navigate to home. For validation, check required fields and email format locally; let Firebase enforce its configured password policy.

**Rationale**: [Firebase's web password-auth guide](https://firebase.google.com/docs/auth/web/password-auth) explicitly states successful creation signs in the new user automatically. The application already configures Firebase and Auth, but its route array is empty. Error codes and policy depend on project configuration; email enumeration protection can limit detailed duplicate-account feedback.

**Alternatives considered**: A custom registration backend or separate profile store adds privileges and complexity without serving the requirement; an extra sign-in request after registration is unnecessary.

## Crashlytics availability and integration

**Decision**: Use the official Firebase Crashlytics web preview with its Angular provider and `recordError` for handled registration failures. Add a compatible direct `@firebase/crashlytics` dependency to the existing Angular application, and prove that it operates with the same Firebase app used by AngularFire before acceptance. Use sanitized synthetic errors and allowlisted category metadata, never raw Firebase errors or submitted values.

**Rationale**: [Firebase's web setup guide](https://firebase.google.com/docs/crashlytics/web/get-started) documents `provideCrashlytics` for Angular, while the [customization guide](https://firebase.google.com/docs/crashlytics/web/customize-crash-reports) documents `recordError`, optional metadata, batching and sampling. The [published Crashlytics package](https://registry.npmjs.org/%40firebase%2Fcrashlytics/latest) exposes Angular and browser entry points. The existing Firebase 12.19 installation lacks those exports; the current Firebase 13 wrapper exposes them but AngularFire 21 depends on Firebase 12. Resolve and test the direct package against the existing app instance rather than assume that a root upgrade fixes the dependency tree. Verify TypeScript, bundle budgets, and actual dashboard delivery before rollout.

**Alternatives considered**: A custom server relay is unnecessary for browser reporting and would introduce an unauthenticated ingestion surface. Cloud Logging/Error Reporting alone is not the requested Crashlytics destination. Replacing Angular or upgrading the whole application to Angular 22 just to obtain a newer dependency expands scope.

**Availability and limitations**: Firebase labels web Crashlytics a preview without SLA or deprecation policy. The project needs Blaze billing, owner setup, and enabled telemetry APIs; telemetry is batched and sampling is configurable. Set 100% sampling for acceptance. Reporting remains best-effort while offline or when telemetry fails; disclose failures through sanitized local error reporting without blocking the toast or retry. A live test project's dashboard must be checked to establish actual ingestion; unit mocks alone cannot prove it.

## Responsive and accessible UI

**Decision**: Use Angular reactive forms, Material form controls and snack bar, semantic labels, responsive sizing, explicit focus management and accessible status feedback. Use signals for pending state and disable repeat submission while pending.

**Rationale**: This follows the repository constitution and `application/AGENTS.md`, preserves keyboard access and supports narrow and wide layouts. Automated AXE checks plus manual keyboard and viewport tests cover different accessibility risks.

**Alternatives considered**: Native form controls without Material are viable, but Material is already installed and provides a consistent snack bar and field patterns. A separate UI framework is unnecessary.

## Firebase testing strategy

**Decision**: Exercise Auth through the [Firebase Authentication emulator](https://firebase.google.com/docs/emulator-suite/connect_auth) in a demo project for registration and session integration; use mocks for individual errors and an isolated, configured live project for Crashlytics.

**Rationale**: The emulator safely covers Auth without creating production accounts. It does not prove Crashlytics ingestion; a live dashboard check is a distinct release gate.

**Alternatives considered**: Mocks alone do not verify SDK/Auth integration; running routine tests against the production project risks real accounts and billing.

## Implementation verification

- Node.js 24.15.0, npm 11.12.1, Java, and Firebase CLI 15.35.0 were available in the implementation environment.
- `@firebase/crashlytics` 0.2.0 and `axe-core` 4.14.1 resolve with Angular 21.2, AngularFire 21.0.0, and Firebase 12.19.0 in one dependency tree; `npm ls` reports Firebase deduplicated at 12.19.0.
- The Angular provider from `@firebase/crashlytics/angular` and the existing Firebase app both build successfully. The production build completes, with an existing initial-bundle warning exceeding the configured 500 kB budget (816.91 kB initial output). The implementation did not create a second Firebase app instance.
