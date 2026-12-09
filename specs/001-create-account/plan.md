# Implementation Plan: Create Account

**Branch**: `main` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-create-account/spec.md`

## Summary

Add a responsive, accessible Angular registration flow reachable from a minimal login entry page. Create the user through the existing Firebase Auth instance and route to home only after success, with the authenticated state visible. Show a friendly Material snack bar for validation and registration failures and report sanitized, categorized handled errors through the Firebase Crashlytics web preview. Firebase web Crashlytics is available but requires project setup, Blaze billing, and a compatible SDK; see [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript ~5.9; Angular 21.2; Node.js compatible with the project's Angular CLI.

**Primary Dependencies**: Existing Angular standalone APIs, Angular Material/CDK, AngularFire 21, Firebase Web Auth; add a compatible Firebase Crashlytics web SDK and AXE test dependency after verifying versions. The existing Firebase 12 installation does not include Crashlytics.

**Storage**: Firebase Authentication stores the account; its SDK manages client authentication persistence. No Firestore profile or credential store is added.

**Testing**: Angular/Vitest focused component, service, and route integration tests; Firebase Auth emulator integration; automated AXE and keyboard/viewport checks; application production build; a separately configured real Firebase project for Crashlytics delivery verification.

**Target Platform**: Responsive browser application on narrow and wide viewports.

**Project Type**: Angular web application.

**Performance Goals**: Meet the spec's two-minute registration usability target; no additional latency target for Firebase network operations.

**Constraints**: WCAG AA; no sensitive data in diagnostics or messages; friendly error feedback cannot depend on telemetry availability; never claim an unconfirmed registration succeeded. Web Crashlytics is a preview and requires Blaze, appropriate owner permissions and a compatible SDK. Telemetry is buffered/sampled and cannot guarantee delivery during disconnects.

**Scale/Scope**: One registration journey, a minimal login entry point, a signed-in home destination, and categorized failure reporting; no profile, password recovery, or additional authentication methods.

## Constitution Check

*GATE: evaluated before research and re-evaluated after design.*

| Principle | Design and implementation gate |
|-----------|--------------------------------|
| I. Angular and TypeScript | PASS: standalone lazy-loaded routes, strict types, reactive forms, signals, `inject()`, and narrowly scoped services. |
| II. Firebase security and data integrity | PASS: client validates inputs, Firebase Auth owns credentials, diagnostics contain only allowlisted categories, and no new Firestore or privileged endpoint is introduced. Existing rules are not relied upon for this feature. |
| III. Test-first quality | PASS: write focused tests before completing implementation; exercise route/Auth boundaries with the Auth emulator and pass the application build. A live test project is needed to verify actual Crashlytics ingestion. |
| IV. Accessible, responsive UX | PASS: semantic labeled inputs, keyboard and focus behavior, accessible snack bar, WCAG AA and automated AXE checks at narrow and wide widths. |
| V. Simplicity | PASS: use existing AngularFire/Auth and Material patterns, no custom backend or additional persistence; add only the SDK and test tooling required for this feature. |

**Post-design gate**: PASS subject to the verification and release prerequisites below; no exception is proposed. Do not mark the feature complete if the SDK compatibility, accessibility, emulator integration, or live telemetry checks fail.

## Project Structure

### Documentation (this feature)

```text
specs/001-create-account/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── registration.md
```

### Source Code (repository root)

```text
application/
├── package.json                  # Compatible web Crashlytics and AXE test dependencies
├── src/app/
│   ├── app.config.ts            # Existing Firebase app/Auth and Crashlytics provider
│   ├── app.routes.ts            # Login, registration and home routes
│   ├── app.html                 # Root router outlet
│   └── ...                      # Focused route components, services and colocated tests
└── src/environments/            # Explicit, safe Auth-emulator configuration as needed
```

**Structure Decision**: Extend the existing application instead of adding a backend. The current root is an Angular starter screen and `routes` is empty: add the minimal entry and home surfaces needed for this journey without inventing a full existing login or shopping-list experience.

## Implementation Sequence

1. Establish a compatible, supported Crashlytics dependency against the existing Angular 21/AngularFire 21 and Firebase app instance. The registry publishes `@firebase/crashlytics` 0.2.0 with Angular 14+ and Firebase app 0.x peers; test resolution, deduplication, initialization and the production bundle. Do not assume upgrading the root `firebase` to 13 deduplicates: AngularFire 21 itself depends on Firebase 12. If compatibility cannot be demonstrated, stop rather than ship a second unverified Firebase instance.
2. Add focused failing tests for the registration and route flows, privacy-safe diagnostics, pending submission behavior, and error handling. Add the smallest necessary AXE test setup.
3. Add responsive, accessible login entry, registration form, and signed-in home routes. Maintain an observable Auth state on home and avoid presenting an unauthenticated visitor as signed in.
4. Submit valid form values via the already provided Firebase Auth instance; handle confirmed success, known errors and unexpected errors separately. Map service codes to safe friendly messages; do not assume duplicate-email detection is always disclosed when enumeration protection is enabled.
5. Add the Firebase Angular Crashlytics provider for uncaught errors and a focused reporter for handled failures using a newly constructed sanitized error and fixed metadata only. Show the snack bar independently of reporting; surface reporting errors without raw data. Check any automatic instrumentation for sensitive input, URLs and request capture before release.
6. Validate unit, route, emulator, accessibility and build gates, then prove actual handled-error ingestion in a separate configured Firebase project at 100% sampling. Document activation prerequisites and actual measured outcomes.

## Release Prerequisites and Risks

- Crashlytics for web is a public preview with no SLA or deprecation policy; Firebase requires the Blaze pay-as-you-go plan, project owner permissions for setup, enabled telemetry APIs, and CLI 15.35.0+ if configured via CLI. Do not change billing, enable APIs, or configure a live project without owner authorization.
- Existing project configuration states email/password is enabled, but the deployed provider and actual password policy must be verified by the project owner. Integration tests use an emulator or isolated test project, never real users.
- `recordError` queues telemetry; completion of a call is not proof of delivery. Use 100% sampling and verify dashboard events in a configured, online environment; FR-007/SC-004 cannot guarantee remote delivery when telemetry or connectivity is unavailable.
- Setup output reports `001-create-account` as its feature identifier; `git branch --show-current` confirms the actual branch is `main`.

## Complexity Tracking

No constitution violations or exceptions are proposed.
