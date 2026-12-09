# Research: Email and Google Sign-in

## Decisions

### Use the existing AngularFire Auth integration

- **Decision**: Implement sign-in with Firebase's modular Auth operations through the existing AngularFire `Auth` provider. Keep presentation in the current login component and auth operations in a focused login service.
- **Rationale**: The application already injects `Auth` in its registration and home features, uses modular Firebase functions, and configures the Auth emulator centrally. This reuses the established integration and avoids new dependencies.
- **Alternatives considered**: A separate authentication library or a new global auth abstraction; both duplicate existing project mechanisms without adding needed capability.
- **Repository evidence**: `application/src/app/app.config.ts`, `application/src/app/registration/registration.service.ts`, and `application/src/app/registration/registration.component.ts`.

### Use Firebase-native sign-in and linking rules

- **Decision**: Use email/password sign-in and Google provider sign-in. Let Firebase link trusted provider pairs automatically. When Firebase reports an existing account with a different credential, require the user to authenticate with the existing email/password account before linking the pending Google credential.
- **Rationale**: Firebase only automatically links some trusted provider combinations. Google is trusted for Google-hosted Gmail addresses, while Google for other domains and unverified email/password identities can be treated differently. The documented collision recovery requires an authenticated existing user before linking; matching email alone is not sufficient proof for every provider combination.
- **Alternatives considered**: Linking solely from a matching email or using a privileged backend to bypass Firebase's ownership checks; rejected because it weakens account security. Creating a second account or merging different user IDs; rejected because saved data ownership and identity merge are outside scope.
- **References**:
  - [Firebase verified email addresses and provider trust](https://firebase.google.com/docs/auth/users#verified_email_addresses)
  - [Firebase Google sign-in and account-exists-with-different-credential handling](https://firebase.google.com/docs/auth/web/google-signin#handling-account-exists-with-different-credential-errors)
  - [Firebase account linking](https://firebase.google.com/docs/auth/web/account-linking)

### Restore password sign-in when a returning Google account lacks that method

- **Decision**: If a returning Google sign-in succeeds but the account has no email/password provider, offer the authenticated user a way to set and link a password to the same Firebase user. If the user cancels or linking fails, retain the successful Google session and do not claim password sign-in is available.
- **Rationale**: Firebase may replace an unverified email/password provider when a trusted Google identity signs in. The existing registration flow does not verify email addresses. Checking the resulting provider list gives the application a direct way to offer recovery without trusting an unverified email or blocking Google access.
- **Alternatives considered**: Assume a matching email always preserves both methods; inconsistent with Firebase provider trust behavior. End the successful Google session when password setup fails; needlessly removes access to the account and its data.
- **Reference**: [Firebase verified email addresses and provider trust](https://firebase.google.com/docs/auth/users#verified_email_addresses).

### Prefer popup sign-in with redirect fallback

- **Decision**: Start Google sign-in from the user's direct button activation using a popup. If the browser blocks or does not support the popup flow, fall back to redirect and process the returned result when the login page loads.
- **Rationale**: Popup mode keeps the login page and pending collision state in the same page in the common case. Firebase recommends redirect for mobile contexts; a fallback supports browsers that cannot complete a popup. User cancellation must not trigger an automatic redirect retry.
- **Alternatives considered**: Redirect for every browser; reliable on mobile but reloads the application for every sign-in and requires additional handling of returned state. Popup-only; simpler but can fail in browsers that block or restrict popups.
- **Reference**: [Firebase Google sign-in](https://firebase.google.com/docs/auth/web/google-signin).

### Do not persist provider credentials or merge different accounts

- **Decision**: Keep a pending Google credential only in memory while the user confirms the existing account. Clear it on success, cancellation, or failure. If linking reports that the Google credential belongs to a different Firebase user, show a safe error and do not merge user IDs or application data.
- **Rationale**: Provider credentials are sensitive and short-lived. Firebase documents that linking fails when the credential belongs to another account, and any merge requires application-specific data handling that this feature does not define.
- **Alternatives considered**: Persist credentials across sessions or automatically merge distinct accounts; rejected because it increases credential exposure and would require an out-of-scope data migration policy.
- **Reference**: [Firebase account linking](https://firebase.google.com/docs/auth/web/account-linking).

## External Configuration and Validation Notes

- Google sign-in must be enabled for the Firebase project, and the deployed application's domains must be authorized.
- Confirm that the Firebase project uses one account per email address; otherwise provider sign-ins can produce separate user IDs and cannot meet the same-account requirement.
- The repository configures the Auth emulator at `http://127.0.0.1:9099` but disables it by default. Emulator checks are suitable for basic auth flows; trusted-provider auto-linking behavior must be verified with focused tests and an authorized non-production Firebase project before release.
- Firebase Auth emulator reference: [Connect to the Authentication emulator](https://firebase.google.com/docs/emulator-suite/connect_auth).
- **Implementation access status**: Google provider enablement, authorized application domains, and the one-account-per-email setting could not be verified because no approved non-production Firebase project was available to this implementation. This is a release-time access blocker; no production Firebase configuration was inspected or changed.
