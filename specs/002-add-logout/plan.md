# Implementation Plan: Logout from Home

**Branch**: `main` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from [spec.md](./spec.md) and the request for a responsive top bar following Angular Material documentation.

## Summary

Add a responsive Material top bar to the signed-in home screen with a labeled logout action. Extend the existing Firebase authentication observer to route confirmed signed-out users to `/login`; keep signed-in content hidden while authentication initializes. Track pending and failure states, prevent duplicate attempts, and preserve the account and data. Cover the component, routes, authentication integration, accessibility, and responsive behavior.

## Technical Context

**Language/Version**: TypeScript ~5.9.2; Angular 21.2 standalone components.

**Primary Dependencies**: Existing Angular Material 21.2, Angular Router, AngularFire/Firebase Auth, and RxJS; no new dependencies planned.

**Storage**: Existing Firebase Auth session persistence; no new application data or storage schema.

**Testing**: Angular unit-test builder with Vitest and jsdom; existing axe-core checks; route/auth integration tests and manual browser checks with the Firebase Auth emulator.

**Target Platform**: Responsive web application in supported desktop and mobile browsers.

**Project Type**: Angular web application.

**Performance Goals**: Login appears within 5 seconds for at least 95% of successful logout attempts under normal connectivity; 90% first-attempt completion in representative usability testing.

**Constraints**: WCAG AA; keyboard and screen-reader access; no protected home content before confirmed authentication; don't conflate logout failure with navigation failure; maintain existing account and data.

**Scale/Scope**: One home-screen top bar and current-session logout flow; existing login and registration pages remain unchanged.

## Constitution Check

*GATE: evaluated before research and re-evaluated after design.*

| Principle | Design and validation | Result |
|-----------|-----------------------|--------|
| I. Angular and TypeScript | Extend the existing standalone OnPush home component with injected dependencies and signals; preserve strict types. | Pass |
| II. Firebase security and data integrity | Use existing Auth instance and observer; no new Firestore or Functions boundary, data deletion, or rules change. Existing security rules remain authoritative. | Pass |
| III. Test-first quality gates | Add focused tests before implementation, route/auth integration coverage, and run tests and application build. | Pass |
| IV. Accessible, responsive UX | Use Material toolbar and a native labeled button, accessible pending/error feedback, focus checks, AXE, keyboard and screen-reader checks at narrow and wide sizes. | Pass |
| V. Simplicity | Reuse existing home component, router, authentication and Material dependencies; no speculative shared service. | Pass |

**Post-design gate**: Pass; no constitutional exception is required. Actual test, build, accessibility, and usability results remain implementation-phase obligations.

## Project Structure

### Documentation (this feature)

```text
specs/002-add-logout/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── logout.md
└── tasks.md             # Later /speckit-tasks output
```

### Source Code (repository root)

```text
application/
├── src/app/
│   ├── app.routes.ts
│   ├── home/
│   │   ├── home.component.ts
│   │   ├── home.component.html
│   │   ├── home.component.css
│   │   └── home*.spec.ts       # Planned focused and integration tests
│   ├── login/
│   └── registration/
├── src/environments/environment.ts
├── angular.json
└── README.md
```

**Structure Decision**: Keep behavior and presentation within the existing home feature unless focused testing demonstrates a need for a small explicit boundary. Route changes are optional if the existing home observer provides the required protection on initial entry and later session changes. Update application documentation only as needed for the implemented validation.

## Design and Execution Outline

1. Write failing focused tests for unresolved, signed-in, signed-out, pending, failure, retry, repeated activation, and already-ended-session states. Add route integration coverage for initial entry, logout, external session loss, back navigation and refresh/direct home entry.
2. Extend the existing `authState` subscription, not a synchronous initial `currentUser` check, to distinguish unresolved status from confirmed signed-out state. Hide signed-in UI until confirmed; route confirmed signed-out state to `/login`, including after external session loss. Avoid duplicate navigation when sign-out and observer notifications overlap.
3. Use the existing Auth instance with the SDK's sign-out operation. Guard pending attempts. If sign-out fails and the user remains authenticated, show an accessible error and allow retry. If the session has ended despite an error, follow the signed-out route. Treat router navigation failure separately: keep signed-in content hidden, report the failure, and provide a way to retry navigation without claiming sign-out failed.
4. Add a single-row `mat-toolbar` and native Material button with visible text. Use flex layout and responsive spacing so title and action remain usable without horizontal overflow at narrow and wide widths. Provide meaningful status/error announcements and verify focus after route changes and errors.
5. Run focused tests, route/auth integration coverage, AXE checks and the application build. Execute the manual emulator, browser, accessibility, timing and usability checks in [quickstart.md](./quickstart.md); record any environment limitations rather than claiming unperformed checks passed.
