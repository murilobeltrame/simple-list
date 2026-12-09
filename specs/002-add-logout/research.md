# Research: Logout from Home

## Responsive Material top bar

**Decision**: Use a single-row Angular Material `mat-toolbar` with a visibly labeled native Material logout button. Position title and action using flex layout and adjust spacing for small screens.

**Rationale**: [Angular Material 21.2 toolbar guidance](https://raw.githubusercontent.com/angular/components/21.2.x/src/material/toolbar/toolbar.md) describes the toolbar as a header/action container and explicitly leaves positioning to the application, recommending flex for a title and right-side actions. Its [button guidance](https://raw.githubusercontent.com/angular/components/21.2.x/src/material/button/button.md) recommends a native button for actions. A visible text label avoids an icon-only control's extra labeling requirement.

**Alternatives considered**: A custom top bar duplicates existing Material styling and behavior; a menu or icon-only action hides the sole action and complicates accessibility. A multi-row toolbar is unnecessary for the current content.

## Session state and logout

**Decision**: Reuse the home component's existing AngularFire `authState` observer and call the Firebase Auth sign-out operation on the injected Auth instance. Only a confirmed signed-out state triggers the login route. Guard concurrent attempts and distinguish sign-out errors from routing errors.

**Rationale**: [Firebase's user-management guidance](https://firebase.google.com/docs/auth/web/manage-users) recommends an observer because a synchronous `currentUser` can be null during initialization. The [Firebase Auth API](https://firebase.google.com/docs/reference/js/auth#signout) provides sign-out. The observer also handles session changes not initiated by the button. Server-side Firestore rules remain the authorization boundary.

**Alternatives considered**: A synchronous `currentUser` check can falsely redirect during initialization. A route guard alone does not react when a session ends while home is already open. Global sign-out, account deletion, and changes to other-device sessions exceed the requested scope.

## Navigation and errors

**Decision**: Route confirmed signed-out users to `/login`, replacing the current home history entry where appropriate; continue checking authentication when home is revisited. If sign-out fails while still signed in, keep the user on home with an accessible retryable error. If login navigation fails after sign-out, hide protected content and offer a navigation retry.

**Rationale**: History replacement improves the normal back-navigation experience, but rechecking authentication is necessary because other history entries and direct visits can still reach home. Separating operation failures avoids claiming a user remains signed in after their session ended.

**Alternatives considered**: Redirecting immediately on button activation can claim success before the session ends. Hiding errors or assuming a router navigation succeeded leaves users stranded.

## Validation and local setup

**Decision**: Add focused Vitest component and router/auth integration tests, extend automated AXE coverage, and manually validate responsive, keyboard, screen-reader, timing and usability outcomes. Use the existing demo-project Auth emulator setup for end-to-end testing.

**Rationale**: The repository already uses Angular's unit-test builder, Vitest, axe-core, and an opt-in Auth emulator. Browser layout, focus, real Auth persistence, and representative-user outcomes are not established by jsdom unit tests alone.

**Alternatives considered**: Mock-only tests cannot prove actual Firebase session persistence or browser layout. Production authentication is inappropriate for unapproved test accounts.

**Known limitation**: The current login page has a registration link but no sign-in form. Same-account reauthentication must be exercised through a test harness against the emulator unless a separate sign-in feature is available; adding a login form is outside scope.
