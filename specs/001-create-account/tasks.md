---
description: "Implementation tasks for email-and-password account creation"
---

# Tasks: Create Account

**Input**: Design documents from `specs/001-create-account/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [registration contract](./contracts/registration.md), [quickstart.md](./quickstart.md)

**Tests**: Focused test-first and integration coverage are required by the project constitution and plan.

**Organization**: Tasks are grouped by user story. Paths are relative to the repository root.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other marked tasks in the same explicitly identified batch, without editing the same files or depending on incomplete work.
- **[US1] / [US2]**: User story from the specification.
- Citation notation such as `data-model.md: Account.Email` identifies the canonical entity and field in [data-model.md](./data-model.md).

## Phase 1: Setup

**Purpose**: Establish dependencies and safe local test prerequisites.

- [X] T001 Confirm a Node.js version supported by Angular 21, npm, Java, and Firebase CLI 15.35.0+ are available for the commands in `specs/001-create-account/quickstart.md`; resolve missing local prerequisites before proceeding.
- [X] T002 Add the compatible `@firebase/crashlytics` web preview package and the smallest AXE testing dependency to `application/package.json`; install dependencies and update the package manager's lockfile if tracked.
- [X] T003 Verify dependency resolution, Firebase app deduplication, Angular 21 compatibility, Crashlytics initialization against the existing Firebase app, and production bundle budgets using `application/package.json` and `application/src/app/app.config.ts`; record results in `specs/001-create-account/research.md` and stop if a single compatible app instance cannot be demonstrated.

## Phase 2: Foundational

**Purpose**: Establish safe Auth integration testing before user story work.

- [X] T004 Add explicit demo-project Auth emulator configuration in `application/src/environments/environment.ts` and `application/src/app/app.config.ts` so local integration tests connect to `http://127.0.0.1:9099` only when explicitly selected and never send test credentials to production.
- [X] T005 Document the exact demo-project selection, emulator startup, application startup, and integration-test commands in `application/README.md`.

**Checkpoint**: The supported dependency path and safe emulator setup are established before story implementation.

## Phase 3: User Story 1 - Create an account and enter the app (Priority: P1)

**Goal**: Navigate from login entry to registration, create an account with Firebase Auth, and arrive at home signed in.

**Independent Test**: Using the Auth emulator, open `/login`, register with unused valid credentials, verify the emulator account exists, and verify `/` displays the signed-in state.

### Tests for User Story 1

> Write these tests first and verify that they fail before implementing the corresponding behavior.

- [X] T006 [P] [US1] Add focused success and route-contract tests for navigation from `/login` through `/register` to authenticated `/` in `application/src/app/registration/registration-success.spec.ts`.
- [X] T007 [P] [US1] Add an Auth emulator integration test for account creation and the resulting signed-in session in `application/src/app/registration/registration.integration.spec.ts`; require explicit demo-project configuration.
- [X] T008 [P] [US1] Update the starter root test in `application/src/app/app.spec.ts` to assert the router outlet replaces the starter screen.

### Implementation for User Story 1

- [X] T009 [P] [US1] Create a standalone, responsive login entry component with a keyboard-accessible create-account link in `application/src/app/login/login.component.ts` and `application/src/app/login/login.component.html`.
- [X] T010 [P] [US1] Implement a focused Firebase Auth registration service in `application/src/app/registration/registration.service.ts` using the existing Auth instance; implement `data-model.md: Account.Email`, `data-model.md: Account.Password`, and `data-model.md: Account.Firebase user identifier` without storing credentials outside Firebase Auth.
- [X] T011 [P] [US1] Create a standalone home component in `application/src/app/home/home.component.ts` and `application/src/app/home/home.component.html` that waits for Auth initialization and distinguishes signed-in from unauthenticated state; implement `data-model.md: Account.Firebase user identifier`.
- [X] T012 [US1] Create the reactive registration form and confirmed-success navigation in `application/src/app/registration/registration.component.ts` and `application/src/app/registration/registration.component.html`, using the service from T010; implement `data-model.md: Account.Email`, `data-model.md: Account.Password`, and `data-model.md: Registration attempt.State`.
- [X] T013 [US1] Configure lazy-loaded `/login`, `/register`, and `/` routes in `application/src/app/app.routes.ts` and replace the starter content with the router outlet in `application/src/app/app.html`; update `application/src/app/app.ts` to remove unused starter state.
- [X] T014 [US1] Run the success, route, and Auth emulator integration tests in `application/src/app/registration/registration-success.spec.ts` and `application/src/app/registration/registration.integration.spec.ts`; confirm the account and signed-in home behavior before continuing.

**Checkpoint**: The success journey is independently demonstrable. This is a partial MVP; failure reporting and accessibility release gates remain in US2 and the final phase.

## Phase 4: User Story 2 - Recover from an unsuccessful attempt (Priority: P2)

**Goal**: Show actionable failure feedback, permit retry, and report sanitized categorized failures to Crashlytics without making feedback depend on telemetry.

**Independent Test**: Submit invalid data and simulate authentication, connectivity, and reporting failures; verify the toast, no false home redirect, retry behavior, and sanitized diagnostic events.

### Tests for User Story 2

> Write these tests first and verify that they fail before implementing the corresponding behavior.

- [X] T015 [P] [US2] Add form and route tests for blank or malformed input, rejected credentials, network failure, generic provider errors, toast feedback, retry, and duplicate submission prevention in `application/src/app/registration/registration-failure.spec.ts`.
- [X] T016 [P] [US2] Add reporter tests for all failure categories, synthetic error privacy, omission of emails/passwords/tokens/raw provider messages, and sanitized fallback reporting in `application/src/app/registration/registration-diagnostics.spec.ts`.
- [X] T017 [P] [US2] Add automated AXE checks and focused accessible-feedback tests for the login, registration, and home views in `application/src/app/registration/registration-accessibility.spec.ts`.

### Implementation for User Story 2

- [X] T018 [US2] Configure the official Angular Crashlytics provider against the existing Firebase app in `application/src/app/app.config.ts`; inspect automatic global and network instrumentation for credentials and personal information before enabling it.
- [X] T019 [US2] Implement sanitized synthetic-error reporting with `recordError` and a sanitized local reporting-failure path in `application/src/app/registration/registration-diagnostics.service.ts`; implement `data-model.md: Registration attempt.Failure category`, `data-model.md: Account.Email`, `data-model.md: Account.Password`, and `data-model.md: Account.Firebase user identifier` privacy boundaries.
- [X] T020 [US2] Add local validation, provider/network error mapping, accessible Material snack bars, independent diagnostic calls, retry, and pending-request protection in `application/src/app/registration/registration.component.ts` and `application/src/app/registration/registration.component.html`; implement `data-model.md: Account.Email`, `data-model.md: Account.Password`, `data-model.md: Registration attempt.State`, and `data-model.md: Registration attempt.Failure category`.
- [X] T021 [US2] Apply responsive sizing, semantic labels, focus management, keyboard usability, contrast, and accessible status feedback in `application/src/app/login/login.component.html`, `application/src/app/registration/registration.component.html`, and `application/src/app/home/home.component.html`.
- [X] T022 [US2] Run the failure, diagnostic, and AXE tests in `application/src/app/registration/registration-failure.spec.ts`, `application/src/app/registration/registration-diagnostics.spec.ts`, and `application/src/app/registration/registration-accessibility.spec.ts`; confirm retries and privacy boundaries.

**Checkpoint**: Both stories work; live telemetry ingestion and full release validation remain required.

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T023 [P] Update `application/README.md` with the preview status, compatible SDK setup, owner/Blaze prerequisites, safe test project configuration, sampling, privacy restrictions, and known telemetry delivery limits; do not activate billing or APIs without authorization.
- [X] T024 [P] Review `application/src/app/app.config.ts`, `application/src/app/registration/registration-diagnostics.service.ts`, and `application/src/app/registration/registration.component.ts` for automatic and manual leakage of email addresses, credentials, tokens, request payloads, and raw provider messages; remediate any leakage before release.
- [X] T025 Run the focused suite, Auth emulator integration, complete application test command, and production build documented in `application/README.md`; fix failures and confirm AXE tests actually execute.
- [ ] T026 Validate `specs/001-create-account/quickstart.md` against a separately authorized Blaze test project with 100% Crashlytics sampling, and confirm actual dashboard delivery for validation, service, and connectivity failures without sensitive data; if project access is unavailable, mark this release gate blocked rather than claiming success.
- [ ] T027 Validate keyboard operation, screen-reader feedback, WCAG AA contrast, and narrow/wide viewport behavior using `specs/001-create-account/quickstart.md`; record any unresolved accessibility failures before release.
- [ ] T028 Conduct representative-user checks for the two-minute completion and understandable-next-action thresholds in `specs/001-create-account/spec.md`; record sample size and results, or mark these acceptance criteria unverified if participants are unavailable.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup**: T001 → T002 → T003. T003 is a compatibility gate; do not proceed with an unverified or duplicate Firebase app.
- **Foundational**: T004 → T005 after setup; no production account testing.
- **US1**: T006–T008 precede implementation; T009–T011 may proceed together after the tests are written. T012 requires T010; T013 requires the route components; T014 follows all US1 implementation.
- **US2**: T015–T017 may be written together after the foundation and can run against the developing US1 behavior. T018 and T019 precede T020; T020 and T021 touch the same form files and must be sequential. T022 follows US2 implementation.
- **Polish**: T023 and T024 may run in parallel after the relevant US2 files exist; T025 follows code changes, including any remediation from T024. T026–T028 follow completed stories and remain release gates.

### User Story Dependencies

- **US1 (P1)**: Depends on setup and foundation; independently validates the successful registration path.
- **US2 (P2)**: Failure and diagnostic tests can be authored independently, but integration requires the registration form and service from US1. Do not claim US2 is independently deployable without those prerequisites.

### Parallel Opportunities

- T006, T007, and T008 touch separate test files.
- T009, T010, and T011 touch separate component/service files after US1 tests exist.
- T015, T016, and T017 touch separate test files.
- T023 and T024 are parallel only while T024 performs review; apply any resulting edits before T025.

## Parallel Example: User Story 1

```text
T006: Write route and successful registration tests.
T007: Write demo Auth emulator integration tests.
T008: Update the root outlet test.
```

## Parallel Example: User Story 2

```text
T015: Write failure and retry tests.
T016: Write sanitized Crashlytics reporter tests.
T017: Write AXE and accessible feedback tests.
```

## Implementation Strategy

### MVP First

Complete setup, the emulator foundation, and US1; independently validate successful signup. This checkpoint is not a full release of the requested feature because US2 error handling and Crashlytics are required.

### Incremental Delivery

Complete US2 and rerun both stories, then satisfy the automated tests, live telemetry, accessibility, and user-outcome release gates. Do not treat queued telemetry as proof of delivery.
