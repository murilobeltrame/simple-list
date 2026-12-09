# Tasks: Email and Google Sign-in

**Input**: Design documents from `specs/003-email-google-login/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/login.md](./contracts/login.md), [quickstart.md](./quickstart.md)

**Tests**: Focused tests are included because the project constitution requires behavior changes to have focused tests and Firebase integration coverage.

**Organization**: Tasks are grouped by user story so each sign-in method can be implemented and validated as an incremental deliverable.

## Phase 1: Setup

**Purpose**: Verify external authentication prerequisites without changing production Firebase configuration.

- [X] T001 Verify Google sign-in, authorized application domains, and one-account-per-email settings in an approved non-production Firebase project; record the verification or access blocker in `specs/003-email-google-login/research.md`. **Access blocker recorded**: no approved non-production project was available; no Firebase settings were changed.

## Phase 2: Foundational

**Purpose**: Shared project infrastructure required before story implementation.

No foundational code changes are required. The Angular app, Material dependencies, AngularFire Auth provider, router, Vitest/jsdom test runner, and opt-in Auth emulator configuration already exist.

---

## Phase 3: User Story 1 - Sign in with email (Priority: P1) - MVP

**Goal**: Allow a returning email/password user to authenticate from `/login` and reach `/` with retryable validation and failure feedback.

**Independent Test**: With a synthetic existing account, valid email/password credentials reach `/`; malformed or rejected credentials stay on `/login`, show safe feedback, and can be retried.

### Tests for User Story 1

> Write these tests first and verify they fail before implementing the email sign-in behavior.

- [X] T002 [P] [US1] Add email/password service tests for accepted credentials, rejected credentials, network failure, retry, and credential-safe errors in `application/src/app/login/login.service.spec.ts`.
- [X] T003 [P] [US1] Add component tests for required/invalid email and password, pending state, duplicate submit prevention, accessible field errors, and success navigation in `application/src/app/login/login.component.spec.ts`.
- [X] T004 [P] [US1] Add an Auth-emulator integration test using a synthetic email/password account to verify sign-in returns the same Firebase user ID in `application/src/app/login/login.auth-emulator.integration.spec.ts`.

### Implementation for User Story 1

- [X] T005 [US1] Implement email/password sign-in in `application/src/app/login/login.service.ts`, using the existing injected Auth provider and resolving `Account identity.Email address`, `Account identity.Credential handling`, `Sign-in attempt.Method`, `Sign-in attempt.Email input`, `Sign-in attempt.Password input`, `Sign-in attempt.Transient state`, `Sign-in attempt.Outcome`, `Authenticated session.Identity`, and `Authenticated session.Lifecycle` as defined in `specs/003-email-google-login/data-model.md`; depends on T002 and T004.
- [X] T006 [US1] Build the reactive email/password form, Material field feedback, pending/error state, and `/` navigation in `application/src/app/login/login.component.ts`, `application/src/app/login/login.component.html`, and `application/src/app/login/login.component.css`, resolving `Sign-in attempt.Email input`, `Sign-in attempt.Password input`, `Sign-in attempt.Transient state`, and `Authenticated session.Navigation` from `specs/003-email-google-login/data-model.md`; depends on T003 and T005.

**Checkpoint**: Email sign-in is independently testable and usable without Google sign-in.

---

## Phase 4: User Story 2 - Sign in with a Google account (Priority: P2)

**Goal**: Allow Google sign-in, safely recover provider collisions, and preserve same-account access to saved lists and email/password sign-in where possible.

**Independent Test**: A synthetic Google identity can reach `/`; cancellation and failures do not report success; provider collisions require proof of the existing account; missing password sign-in is offered restoration without losing a successful Google session.

### Tests for User Story 2

> Write these tests first and verify they fail before implementing the Google sign-in behavior.

- [X] T007 [P] [US2] Add service tests for Google success, popup cancellation and fallback, provider collision, password-confirmed linking, missing-password restoration, and already-linked-credential errors in `application/src/app/login/login.service.spec.ts`.
- [X] T008 [P] [US2] Add component tests for the Google action, collision password prompt, password setup prompt, cancellation feedback, retry, and AXE accessibility in `application/src/app/login/login.component.spec.ts`.
- [X] T009 [P] [US2] Extend the Auth-emulator integration test to verify Google sign-in and same-user linking where emulator behavior supports it, without merging distinct user IDs, in `application/src/app/login/login.auth-emulator.integration.spec.ts`; depends on T001 and T004.

### Implementation for User Story 2

- [X] T010 [US2] Implement Google sign-in, redirect-result handling, pending-credential collision recovery, and same-user provider linking in `application/src/app/login/login.service.ts`, resolving `Account identity.Firebase user ID`, `Account identity.Email address`, `Account identity.Email verification state`, `Account identity.Linked sign-in methods`, `Account identity.Credential handling`, `Sign-in attempt.Method`, `Sign-in attempt.Transient state`, `Sign-in attempt.Pending Google credential`, `Sign-in attempt.Outcome`, `Authenticated session.Identity`, and `Authenticated session.Lifecycle` from `specs/003-email-google-login/data-model.md`; depends on T007 and T009.
- [X] T011 [US2] Add the Google sign-in action and accessible existing-account/password-setup recovery states in `application/src/app/login/login.component.ts`, `application/src/app/login/login.component.html`, and `application/src/app/login/login.component.css`, resolving `Account identity.Linked sign-in methods`, `Account identity.Credential handling`, `Sign-in attempt.Password input`, `Sign-in attempt.Transient state`, `Sign-in attempt.Outcome`, `Authenticated session.Lifecycle`, and `Authenticated session.Navigation` from `specs/003-email-google-login/data-model.md`; depends on T008 and T010.

**Checkpoint**: Google sign-in and email sign-in both resolve to the same Firebase user ID when linked; failed linking never silently merges accounts.

---

## Phase 5: Polish and Cross-Cutting Concerns

**Purpose**: Keep repository documentation current and run the complete validation set.

- [X] T012 [P] Update `application/README.md` to document the implemented login options, Auth emulator setup, and any manual provider-trust checks, replacing outdated statements that the login page has no sign-in form.
- [X] T013 Run the test and build commands from `application/package.json`, execute the scenarios in `specs/003-email-google-login/quickstart.md`, and record actual results or environment limitations in `specs/003-email-google-login/quickstart.md`; depends on T006, T011, and T012.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 verifies external Firebase prerequisites. Email sign-in can proceed if this verification is blocked; Google emulator/provider validation depends on it.
- **Foundational (Phase 2)**: No additional work; existing app infrastructure is sufficient.
- **User Story 1 (Phase 3)**: Can begin after the existing project setup; no dependency on Google sign-in.
- **User Story 2 (Phase 4)**: Builds on the login component and service created for US1 because both stories extend the same files. Its Google behavior remains independently testable.
- **Polish (Phase 5)**: T012 can run in parallel with story implementation; T013 depends on both stories and documentation being complete.

### User Story Dependencies

- **User Story 1 (P1)**: Independent MVP; uses existing registration, routing, and Auth setup.
- **User Story 2 (P2)**: Implement after US1 to avoid concurrent edits to the shared login component/service. It does not depend on email sign-in behavior for its acceptance tests.

### Parallel Opportunities

- T002, T003, and T004 use different test files and can be prepared in parallel.
- After US1, T007, T008, and T009 use separate test files and can be prepared in parallel.
- T012 updates the application README and can be done in parallel with story implementation.
- Service and component implementation tasks within a story are sequential where the component depends on the service contract.

## Parallel Example: User Story 1

```text
Task: T002 - Add email/password service tests in application/src/app/login/login.service.spec.ts
Task: T003 - Add login component tests in application/src/app/login/login.component.spec.ts
Task: T004 - Add Auth-emulator email test in application/src/app/login/login.auth-emulator.integration.spec.ts
```

## Parallel Example: User Story 2

```text
Task: T007 - Add Google service tests in application/src/app/login/login.service.spec.ts
Task: T008 - Add Google UI tests in application/src/app/login/login.component.spec.ts
Task: T009 - Add Auth-emulator provider tests in application/src/app/login/login.auth-emulator.integration.spec.ts
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001 where the authorized test project is available; record any external configuration blocker.
2. Complete T002-T004 before implementing sign-in.
3. Complete T005-T006 and validate the email journey independently.
4. Deliver the email sign-in MVP without waiting for Google provider configuration.

### Incremental Delivery

1. Add email/password sign-in (US1) and validate it with unit and Auth-emulator tests.
2. Add Google sign-in and provider linking (US2), including collision and password-restoration behavior.
3. Update documentation and run full tests, build, accessibility, and quickstart checks.

## Notes

- Every task uses the required checkbox, sequential ID, optional `[P]`, story label for story tasks, and exact file path.
- Tests are required by the project constitution and implementation plan; verify focused tests fail before their corresponding implementation.
- The Auth emulator may not reproduce Firebase's trusted-provider rules; record actual behavior and complete provider-trust validation only in an authorized non-production project.
- Firebase configuration verification is not authorization to change production settings.
