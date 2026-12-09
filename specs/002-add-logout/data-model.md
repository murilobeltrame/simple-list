# Data Model: Logout from Home

This feature adds no persisted records, fields, migrations, or Firestore changes.

## Existing authentication session

| Attribute | Meaning |
|-----------|---------|
| Authentication state | Unresolved during initialization, then signed in or signed out as reported by the existing Auth observer. |
| Current user | Existing Firebase user when signed in; absent when confirmed signed out. Not rendered in the new control. |
| Persistence | Managed by existing Firebase Auth configuration; sign-out ends the current session without deleting the account or saved data. |

## Transient home interaction state

| State | Meaning and invariant |
|-------|-----------------------|
| Checking session | No signed-in content or logout control; do not infer signed-out status before the observer resolves. |
| Signed in | Signed-in home and logout action are available. |
| Logout pending | One sign-out operation is in flight; repeated activation cannot start another. |
| Logout failure | Session remains active; accessible error and retry are available. |
| Signed out | Signed-in content is hidden and navigation to `/login` is requested. |
| Navigation failure | Session is signed out but `/login` was not reached; retain hidden signed-in content, expose an error and navigation retry. |

## Transitions

- Checking session → signed in or signed out on the first definitive observer result.
- Signed in → logout pending on activation; pending → logout failure on sign-out rejection with an active session; retry begins a new pending attempt.
- Signed in or logout pending → signed out when the observer reports no user, including external session loss or an already-ended session. Sign-out completion and observer events must not result in conflicting or repeated navigation.
- Signed out → login on successful navigation; signed out → navigation failure on a rejected or unsuccessful route transition; navigation retry repeats only the route transition.
- A new home visit starts by checking session again; authentication cannot be bypassed by back navigation, refresh, or direct entry.
