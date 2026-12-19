# Feature Specification: Authenticated List Management

**Feature Branch**: `not-created`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "uma lista de "listas" na tela principal autenticada. nessa tela deve conter uma lista, um botão flutuante para adicionar uma nova lista e, uma vez uma lista selecionada, deve ser possível apaga-la."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View and create lists (Priority: P1)

As an authenticated user, I want to see my lists on the main screen and add a new one so that I can organize the items I want to track.

**Why this priority**: Seeing and creating lists is the core value of the feature and makes the main screen useful.

**Independent Test**: Sign in, open the main screen, and verify that the account's lists are shown and a new named list can be added and remains available after returning to the screen.

**Acceptance Scenarios**:

1. **Given** an authenticated user with saved lists, **When** they open the main screen, **Then** they see their lists and no lists belonging to another account.
2. **Given** an authenticated user with no saved lists, **When** they open the main screen, **Then** they see an empty state and an available floating action button for adding a list.
3. **Given** an authenticated user on the main screen, **When** they activate the floating action button and submit a valid list name, **Then** the new list is saved and appears in their list of lists.
4. **Given** the user submits a list name that is empty or contains only whitespace, **When** they try to save it, **Then** the list is not created and they are told how to correct the name.
5. **Given** a list could not be loaded or saved, **When** the operation fails, **Then** the user sees an understandable message and can retry without losing entered information.

---

### User Story 2 - Delete a selected list (Priority: P2)

As an authenticated user, I want to select one of my lists and delete it so that I can remove lists I no longer need.

**Why this priority**: Deletion keeps the user's list collection manageable, while depending on the list view and selection established in the primary story.

**Independent Test**: Sign in with an existing list, select it on the main screen, and verify that deletion removes only that list after confirmation.

**Acceptance Scenarios**:

1. **Given** an authenticated user with at least one list on the main screen, **When** they select a list, **Then** the selection is visibly indicated and a delete action becomes available without navigating away.
2. **Given** a list is selected, **When** the user chooses delete, **Then** they are asked to confirm which list will be deleted.
3. **Given** the deletion confirmation is shown, **When** the user cancels, **Then** the list remains and the user returns to the list view without a selection.
4. **Given** the deletion confirmation is shown, **When** the user confirms, **Then** the selected list is deleted and no longer appears, while any separate associated content is preserved.
5. **Given** a delete operation fails, **When** the failure is reported, **Then** the list remains visible, the user receives an understandable message, and they can retry.
6. **Given** no list is selected, **When** the user views the main screen, **Then** no list can be deleted.

### Edge Cases

- The list view must remain usable when the account has no lists or only one list.
- A list belonging to another account must never appear in the signed-in user's list view or be available for reading, changing, or deletion by that user.
- List names containing leading or trailing whitespace are saved without that whitespace; names that are empty after trimming are rejected.
- If a list is removed elsewhere before the user confirms deletion, the user is informed that it is no longer available and the list view is refreshed.
- A failed load, create, or delete operation must not be presented as successful.
- List selection, creation, and deletion must remain operable using a keyboard and assistive technology at narrow and wide viewport sizes.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The authenticated main screen MUST show the signed-in user's saved lists and MUST prevent the user from reading or changing lists belonging to other accounts.
- **FR-002**: The main screen MUST provide a floating action button that lets the user begin adding a list.
- **FR-003**: The system MUST let the user create a list with a non-empty name and show the created list in the list view.
- **FR-004**: The system MUST trim leading and trailing whitespace from list names and MUST reject names that are empty after trimming, with clear corrective feedback.
- **FR-005**: The system MUST preserve a user's lists when they leave and return to the authenticated main screen.
- **FR-006**: The system MUST allow the user to select a list on the main screen, visibly indicate the selection, and make a delete action available only while a list is selected.
- **FR-007**: Before deleting a selected list, the system MUST identify the list and require the user to confirm the deletion.
- **FR-008**: When the user confirms deletion, the system MUST remove only the selected list; separate associated content MUST be preserved.
- **FR-009**: When the user cancels deletion, the system MUST retain the list and clear the selection.
- **FR-010**: If loading, creating, or deleting a list fails, the system MUST provide understandable feedback, preserve user-entered information where applicable, and allow retrying.
- **FR-011**: The list view MUST provide an understandable empty state when the user has no lists.
- **FR-012**: List viewing, creation, selection, confirmation, and deletion MUST be keyboard operable and accessible to assistive technologies at narrow and wide viewport sizes.
- **FR-013**: Each list MUST have an identifier that is not shown to users, a title, and a completion status that starts as incomplete. The completion status MUST NOT be shown or changed in this feature.

### Key Entities *(include if feature involves data)*

- **List**: A user-owned record with an internal identifier, a title, and a completion status. Its identifier is not shown to the user; its completion status starts as incomplete and is not exposed or changed in this feature.
- **Authenticated user**: The account whose lists are shown and managed on the main screen.
- **List selection**: The current choice of one list on the main screen, which determines which list a delete action applies to.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all tested account-isolation scenarios, users see only their own lists and cannot delete another user's list.
- **SC-002**: At least 90% of representative users can create a named list from the authenticated main screen within 30 seconds without assistance.
- **SC-003**: In all tested deletion scenarios, only the selected list is deleted, and only after explicit confirmation; canceling leaves the list intact.
- **SC-004**: In all tested load, create, and delete failures, users receive clear feedback and the interface does not indicate that the operation succeeded.
- **SC-005**: Users can complete list creation and deletion using only a keyboard at narrow and wide viewport sizes, with no critical automated accessibility violations.

## Assumptions

- The main screen is available only after the existing sign-in flow confirms an authenticated user.
- Lists are private to the account that owns them and persist when the user returns to the main screen.
- Selecting a list for deletion does not open it or navigate away from the main screen.
- Deleting a list requires confirmation and removes only that list; separate associated content, if any, is preserved.
- The list completion status is stored as incomplete when a list is created; displaying or changing that status is outside this feature.
- List names must contain at least one non-whitespace character; different lists may have the same name.
- Sharing, renaming, sorting, and restoring deleted lists are outside this feature's scope.
