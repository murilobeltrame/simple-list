# UI and Authentication Contract: Logout

## Home screen

- While authentication is unresolved, show session-checking feedback but no signed-in home content or logout action.
- For a confirmed signed-in user, show a responsive Material top bar with a visible, keyboard-operable **Log out** button.
- Activating the button requests sign-out of the current session. While pending, communicate progress accessibly and prevent concurrent attempts.
- On a sign-out error with an active session, remain on home, announce an understandable error, and allow retry. Do not expose raw provider errors or credentials.
- If the session is already ended or ends independently, hide signed-in content and navigate to `/login`.

## Routing

- Successful logout and any confirmed signed-out home entry or state change lead to `/login`. Back navigation, refresh, and direct home entry cannot restore signed-in content without a new authenticated session.
- Prefer replacing the current history entry on the redirect, but do not rely on history replacement as authorization.
- If the router rejects or cannot complete the transition, do not claim the session is still active; keep protected content hidden, show an accessible navigation error, and allow retry.

## Accessibility and data

- The top bar uses semantic header context; avoid `role="toolbar"` unless the interaction implements the corresponding toolbar keyboard behavior.
- The button, status, and errors must satisfy WCAG AA, work with assistive technology and keyboard input, and remain usable at narrow and wide viewport widths.
- Account and saved data remain unchanged; sign-out does not promise global revocation or logout on other devices.

There is no new HTTP endpoint, server interface, or persistent data schema.
