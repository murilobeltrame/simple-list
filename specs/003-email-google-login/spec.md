# Feature Specification: Email and Google Sign-in

**Feature Branch**: `feature/logout-from-home`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "login page should have the possibility to also login by email or google account"

## Clarifications

### Session 2026-12-08

- Q: If a Google sign-in uses an email already registered with an email-and-password account, how should the app handle it? → A: Automatically link Google to the email-and-password account when the email addresses match.
- Q: If Firebase cannot automatically link a Google sign-in to an existing email-and-password account based on its trusted-provider rules, should the app ask the user to sign in with their existing password before linking? → A: Ask for the existing password when needed, then link the Google identity after successful email-and-password sign-in.
- Q: If Firebase's trusted Google sign-in replaces an existing unverified email-and-password credential, should the app ask the signed-in user to set a password so both sign-in methods continue to work? → A: Ask the user to set a password after Google signs them into the existing account if Firebase did not retain the password method.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in with email (Priority: P1)

As a returning user with an email-and-password account, I want to sign in from the login page so that I can access my saved lists.

**Why this priority**: Email is the standard sign-in option for accounts created through the existing account-creation flow.

**Independent Test**: Enter valid credentials for an existing account and verify that the user reaches home with their saved lists available.

**Acceptance Scenarios**:

1. **Given** a returning user on the login page, **When** they enter valid email and password credentials and submit, **Then** they are signed in and taken to home.
2. **Given** a user enters missing or malformed credentials, **When** they submit the form, **Then** the form explains what needs correction and does not sign them in.
3. **Given** a user enters credentials that are not accepted, **When** sign-in fails, **Then** they remain on the login page, see an understandable message, and can correct their details or retry.
4. **Given** an email sign-in attempt is in progress, **When** the user submits again, **Then** the application does not start a concurrent duplicate attempt.

---

### User Story 2 - Sign in with a Google account (Priority: P2)

As a user with a Google account, I want to sign in using that account so that I can access my lists without entering a separate password.

**Why this priority**: This provides a convenient alternative for users who prefer to use their Google identity.

**Independent Test**: Select the Google sign-in option, complete the account-provider flow successfully, and verify that the user reaches home signed in.

**Acceptance Scenarios**:

1. **Given** a user on the login page, **When** they select Google sign-in and successfully complete the provider flow, **Then** they are signed in and taken to home.
2. **Given** a user cancels the Google sign-in flow, **When** they return to the application, **Then** they remain on the login page without being shown as signed in and can try again.
3. **Given** Google sign-in fails, **When** the failure is returned to the application, **Then** the user remains on the login page, sees an understandable message, and can retry.
4. **Given** a Google sign-in attempt is in progress, **When** the user activates the option again, **Then** the application does not start a concurrent duplicate attempt.
5. **Given** Google verifies an email address that matches an existing email-and-password account, **When** the user successfully signs in with Google, **Then** both sign-in methods provide access to the same account and its saved lists.
6. **Given** the authentication service cannot automatically link a matching Google identity, **When** the user successfully signs in with the existing email and password, **Then** the Google identity is linked to that account and the user retains access to its saved lists.
7. **Given** the user cannot authenticate with the existing email and password when linking is required, **When** the attempt fails or is cancelled, **Then** the identities remain unlinked and the user can retry or use the original sign-in method.
8. **Given** a returning Google sign-in leaves the account without an email-and-password sign-in method, **When** the user sets a password, **Then** both methods provide access to the same account and saved lists.
9. **Given** setting or linking a password fails or is cancelled, **When** the Google sign-in has already succeeded, **Then** the user reaches home with the Google session and sees that password sign-in has not been restored.

### Edge Cases

- The application must not show home as authenticated until sign-in has succeeded.
- An unavailable network or authentication service must leave the user on the login page with a clear, retryable message.
- A user who cancels Google sign-in must not be treated as having experienced a successful sign-in or a completed failure.
- If Google verifies an email address matching an existing email-and-password account, a successful Google sign-in links both sign-in methods to that same account.
- If the authentication service cannot automatically link a matching Google identity, the user must authenticate with the existing email and password before the identities are linked.
- A Google identity MUST NOT be linked to an existing account unless Google verifies the matching email address and, when required by the authentication service, the user also authenticates with the existing account.
- If the user cannot authenticate with the existing account or cancels the confirmation step, the identities remain unlinked and the user can retry or use the original sign-in method.
- If a returning Google sign-in leaves the account without an email-and-password sign-in method, the user must be offered a way to set and link a password; failure or cancellation must not end the successful Google session or be reported as restored password access.
- Repeated activation of either sign-in option while its attempt is in progress must not create concurrent requests.
- Error messages and any diagnostic information must not expose passwords, tokens, or other credentials.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The login page MUST offer email-and-password sign-in and Google-account sign-in as distinct, clearly labeled options.
- **FR-002**: Email sign-in MUST collect an email address and password and MUST reject missing or malformed values with understandable feedback before attempting authentication.
- **FR-003**: When valid email credentials are accepted for an account, the system MUST establish an authenticated session and take the user to home.
- **FR-004**: When a user successfully completes Google sign-in, the system MUST establish an authenticated session and take the user to home.
- **FR-005**: The system MUST NOT present the user as signed in or expose signed-in home content until authentication succeeds.
- **FR-006**: If email or Google authentication fails before establishing a session, the system MUST keep the user on the login page, show an understandable message, and allow another attempt. Failures when restoring password sign-in after Google authentication MUST follow FR-013.
- **FR-007**: If the user cancels Google sign-in, the system MUST return them to the login page without treating the cancellation as a successful sign-in.
- **FR-008**: The system MUST prevent concurrent duplicate attempts for the same sign-in option while an attempt is in progress.
- **FR-009**: User-facing messages and diagnostic information MUST NOT include passwords, tokens, or other raw credentials.
- **FR-010**: Both sign-in options, their inputs, and their feedback MUST be keyboard operable, accessible to assistive technologies, and usable at narrow and wide viewport sizes.
- **FR-011**: When Google verifies an email address matching an existing email-and-password account, the system MUST link the Google identity to that account when the authentication service permits automatic linking.
- **FR-012**: If the authentication service does not permit automatic linking, the system MUST require successful authentication with the existing email-and-password account before linking the Google identity and preserving access to its saved lists.
- **FR-013**: If a returning Google sign-in leaves the account without an email-and-password sign-in method, the system MUST offer the user a way to set and link a password to that same account; if this fails or is cancelled, the user MUST still reach home with the Google session and the system MUST NOT claim that password sign-in is available.

### Key Entities *(include if feature involves data)*

- **Account**: A user identity authenticated through an email-and-password credential, a Google account, or both when their verified email addresses match.
- **Sign-in attempt**: A user's selection of a sign-in method and the resulting success, failure, or cancellation.
- **Authenticated session**: The confirmed signed-in state that allows the user to access home and their saved lists.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all tested successful email sign-in scenarios, users reach home with an authenticated session within 5 seconds under normal connectivity.
- **SC-002**: In all tested successful Google sign-in scenarios, users reach home with an authenticated session within 5 seconds after completing all required authentication steps under normal connectivity.
- **SC-003**: In all tested invalid-credential, authentication-failure, and Google-cancellation scenarios, users remain unauthenticated on the login page and can retry or correct their input.
- **SC-004**: At least 90% of representative returning users can identify and complete their preferred sign-in option without assistance.
- **SC-005**: Users can complete both sign-in flows using only a keyboard at narrow and wide viewport sizes, and automated accessibility checks report no critical violations.
- **SC-006**: In all tested returning Google sign-in scenarios where password sign-in is unavailable, users are offered password setup; successful setup enables both sign-in methods for the same account, while unsuccessful setup preserves Google access to home and is not reported as complete.

## Assumptions

- Email sign-in uses the email-and-password account credentials supported by the existing account-creation flow.
- Google sign-in may be used for an existing Google-associated account or to establish an account on a user's first successful sign-in, subject to the application's existing account policies.
- Sign-in is the scope of this feature; account creation, password recovery, and changes to signed-in home behavior are outside scope.
- Normal connectivity means the authentication service is reachable and responding normally.
