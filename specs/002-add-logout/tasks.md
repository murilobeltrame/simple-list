---

description: "Implementation tasks for logout from home"
---

# Tasks: Logout from Home

**Input**: Design documents from `specs/002-add-logout/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [logout contract](./contracts/logout.md), and [quickstart.md](./quickstart.md)

**Tests**: The project constitution and implementation plan require focused test-first, route/auth integration, AXE, and build validation.

**Organization**: Tasks are grouped by user story. `[P]` identifies tasks that can run concurrently once their stated prerequisites are complete and that modify different files.

## Phase 1: Setup

**Purpose**: Verify the existing project and safe validation setup; no new dependencies or project initialization are planned.

- [X] T001 Verify the existing Angular Material, Firebase Auth, test commands, and demo-emulator configuration in `application/package.json`, `application/README.md`, and `application/src/environments/environment.ts`; use existing tooling and do not enable production test accounts.

## Phase 2: Foundational

**Purpose**: Establish shared, initialization-safe session handling and login navigation needed by both stories.

- [ ] T002 [P] Add failing tests in `application/src/app/home/home.session.spec.ts` for unresolved authentication, confirmed signed-in state, confirmed signed-out initial entry, and hiding signed-in content until the observer resolves.
- [ ] T003 [P] Add failing navigation tests in `application/src/app/home/home.navigation.spec.ts` for redirecting a confirmed signed-out user to `/login`, using history replacement where appropriate, and displaying a retryable navigation error without exposing signed-in content when navigation fails.
- [ ] T004 Implement the shared session-state and login-navigation behavior in `application/src/app/home/home.component.ts` and `application/src/app/home/home.component.html`; use the existing Auth observer, separate unresolved from signed-out state, and handle unsuccessful or rejected navigation explicitly. Make T002 and T003 pass.

**Checkpoint**: Session initialization and safe signed-out home entry work before story-specific additions.

## Phase 3: User Story 1 - Sign out from home (Priority: P1) — MVP

**Goal**: A signed-in user can log out from a responsive Material top bar, reach login, and recover from failures.

**Independent Test**: Sign in with an emulator account, select logout, and verify login appears and back navigation, refresh, or direct home entry cannot restore the prior session. Verify pending, retry, keyboard and accessibility behavior.

### Tests for User Story 1

Write T005–T008 before the corresponding implementation; confirm the new behavioral tests fail first.

- [ ] T005 [P] [US1] Add focused tests in `application/src/app/home/home.logout.spec.ts` for successful logout, an already-ended session, an active-session sign-out failure and retry, pending feedback, repeated activation, and no contradictory navigation or error when the session ends during sign-out.
- [ ] T006 [P] [US1] Add router/auth integration tests in `application/src/app/home/home.logout-routing.spec.ts` for logout to `/login`, home re-entry after logout, direct entry and history navigation, including a failed login transition followed by navigation retry.
- [ ] T007 [P] [US1] Add AXE and keyboard-oriented tests in `application/src/app/home/home.accessibility.spec.ts` for the labeled Material logout action and accessible pending and failure feedback; exercise the signed-in and failure views.
- [ ] T008 [P] [US1] Add an explicitly opt-in demo Auth emulator integration test or harness in `application/src/app/home/home.auth-emulator.integration.spec.ts` that signs in an emulator-only account, logs out, verifies the session stays ended after home re-entry, and reauthenticates the same account to check account and applicable fixture data remain intact; never silently connect to production.

### Implementation for User Story 1

- [ ] T009 [US1] Implement guarded Firebase Auth sign-out, pending state, active-session error and retry, already-ended-session handling, and coordination with the session observer in `application/src/app/home/home.component.ts`; distinguish logout failure from navigation failure and never expose raw provider errors.
- [X] T010 [US1] Add the signed-in single-row `mat-toolbar`, visible native Material **Log out** button, accessible pending/error feedback, and navigation retry in `application/src/app/home/home.component.html`; import required Material modules in `application/src/app/home/home.component.ts`.
- [ ] T011 [US1] Implement responsive flex positioning, spacing, and readable error/status presentation in `application/src/app/home/home.component.css`, keeping the title and action usable without horizontal overflow at 320 and 1280 CSS pixels.
- [ ] T012 [US1] Run the focused logout, route, accessibility, and explicitly configured emulator checks for `application/src/app/home/home.logout.spec.ts`, `application/src/app/home/home.logout-routing.spec.ts`, `application/src/app/home/home.accessibility.spec.ts`, and `application/src/app/home/home.auth-emulator.integration.spec.ts`; fix failures or explicitly report unavailable emulator validation.

**Checkpoint**: User Story 1 is independently testable and delivers the MVP.

## Phase 4: User Story 2 - Route signed-out users to login (Priority: P2)

**Goal**: Signed-out home entry and session loss while viewing home both lead to login, without an initialization flash.

**Independent Test**: Open home with no active session and verify login appears; separately end an active session externally while home is open and verify the same result.

### Tests for User Story 2

- [ ] T013 [P] [US2] Add tests in `application/src/app/home/home.signed-out.spec.ts` for unresolved session state, initial signed-out state, and a signed-in-to-signed-out observer transition without pressing logout; confirm no signed-in content remains visible.
- [ ] T014 [P] [US2] Add route integration tests in `application/src/app/home/home.session-routing.spec.ts` for direct signed-out entry, external session loss while on home, and a subsequent direct or refreshed home visit; verify `/login` is reached without duplicate navigation.

### Implementation for User Story 2

- [ ] T015 [US2] Verify and, where T013 or T014 exposes a gap, extend the shared Auth observer and redirect handling in `application/src/app/home/home.component.ts` and `application/src/app/home/home.component.html` to handle external session loss and re-entry without premature redirects or protected-content flashes.
- [ ] T016 [US2] Run the signed-out state and routing tests in `application/src/app/home/home.signed-out.spec.ts` and `application/src/app/home/home.session-routing.spec.ts` alongside the US1 regression tests; fix any failures.

**Checkpoint**: Both stories work independently without regressions.

## Phase 5: Polish & Cross-Cutting Concerns

- [ ] T017 [P] Update `application/README.md` with the implemented logout behavior, exact focused/emulator test commands, safe demo-only setup, and the existing absence of a login form where relevant.
- [ ] T018 Run `npm test -- --watch=false` and `npm run build` from `application/`; confirm focused tests, route/auth coverage, and AXE checks actually execute and pass, and report failures or unavailable tools.
- [ ] T019 Execute the applicable emulator, responsive, keyboard, screen-reader, error-recovery, timing, and representative-user checks in `specs/002-add-logout/quickstart.md`; record measured outcomes and unavailable checks in `application/README.md` without claiming unperformed checks passed.
- [ ] T020 Review the final behavior against `specs/002-add-logout/spec.md` and `specs/002-add-logout/contracts/logout.md`, including preserved account/data, no sign-in feature expansion, and no changes to Firestore rules or Functions unless a real boundary change is identified.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup**: T001 first.
- **Foundational**: T002 and T003 can run concurrently after T001; T004 follows both tests and blocks implementation of either story.
- **US1**: T005–T008 can run concurrently after T004. T009 and T010 follow their relevant failing tests; both touch the component TypeScript file, so serialize them. T011 follows the toolbar markup in T010. T012 follows T009–T011.
- **US2**: T013 and T014 can run concurrently after T004 and independently of US1 test-file work. T015 follows those tests. Because T015 and US1 implementation touch the same home files, serialize T015 after T009–T011 when delivering both stories. T016 follows T015.
- **Polish**: T017 may proceed independently after the implemented test commands are known. T018–T020 follow both stories; complete T019 after T018, and T020 after all applicable validation.

### Story Dependencies

- **US1 (P1)**: Depends only on shared foundational work; it includes safe home re-entry after logout.
- **US2 (P2)**: Depends on the same foundation, not on US1's logout control; external-session-loss tests are independently executable. When both are delivered, serialize shared-file edits and run US1 regressions.

### Parallel Example: User Story 1

After T004, separate contributors can concurrently write the component tests (T005), route tests (T006), AXE tests (T007), and opt-in emulator integration test (T008), because each owns a different file. Implement the shared component changes afterward.

### Parallel Example: User Story 2

After T004, one contributor can write the observer-state tests (T013) while another writes the route tests (T014). Reconcile both before modifying shared home files in T015.

## Implementation Strategy

### MVP First

1. Complete setup and foundational tasks T001–T004.
2. Complete US1 tasks T005–T012, with tests written before their behavior.
3. Validate logout independently and document any unavailable emulator or manual checks before considering release.

### Incremental Delivery

1. Deliver the shared initialization-safe session foundation.
2. Deliver US1 and validate the logout MVP.
3. Deliver and independently validate US2's external-session-loss and signed-out-entry coverage.
4. Run cross-cutting test, build, accessibility, usability, and documentation checks.

## Notes

- The data model describes existing session attributes and transient interaction states; it introduces no persisted entities or constrained data fields requiring field-level implementation citations.
- The existing login screen has no sign-in form; same-account reauthentication is an emulator test-harness concern, not a new feature.
- Preserve existing Firebase security boundaries and never treat client routing as a substitute for Firestore authorization.
