# Feature Specification: Markdown Notes Application

**Feature Branch**: `001-markdown-notes-app`
**Created**: 2025-12-17
**Status**: Draft
**Input**: User description: "A simple web-based application for writing, previewing, and managing Markdown notes. Users can create, edit, delete, and browse their notes. Each note supports Markdown syntax, and the UI includes a live preview pane that updates as the user types. User is authenticated using social login (Github or Google), or static usename (email) and password. Each user can manage only his own documents. Maximum document size is 2 MiB."

## User Scenarios & Testing

### User Story 1 - User Authentication (Priority: P1)

A user visits the application and needs to sign in before accessing their notes. They can choose to authenticate using their GitHub account, Google account, or by creating an account with email and password.

**Why this priority**: Authentication is the foundation for all other features. Without user identity, notes cannot be associated with their owner, and multi-user isolation cannot be enforced.

**Independent Test**: Can be fully tested by attempting sign-in flows for each authentication method and verifying successful session creation. Delivers secure access to the application.

**Acceptance Scenarios**:

1. **Given** an unauthenticated user on the landing page, **When** they click "Sign in with GitHub" and authorize the app, **Then** they are redirected to their notes dashboard as an authenticated user.
2. **Given** an unauthenticated user on the landing page, **When** they click "Sign in with Google" and authorize the app, **Then** they are redirected to their notes dashboard as an authenticated user.
3. **Given** an unauthenticated user on the sign-up page, **When** they enter a valid email and password and submit, **Then** an account is created and they are redirected to their notes dashboard.
4. **Given** an existing user with email/password credentials, **When** they enter their credentials on the login page, **Then** they are authenticated and redirected to their notes dashboard.
5. **Given** an authenticated user, **When** they click "Sign out", **Then** their session ends and they are redirected to the landing page.

---

### User Story 2 - Create and Edit Notes with Live Preview (Priority: P2)

An authenticated user wants to create a new markdown note and see a live preview of the rendered output as they type. They can also edit existing notes with the same live preview functionality.

**Why this priority**: This is the core value proposition of the application - the ability to write markdown with instant visual feedback.

**Independent Test**: Can be fully tested by creating a new note, typing markdown content, observing real-time preview updates, saving, and reopening to verify persistence. Delivers the primary note-taking experience.

**Acceptance Scenarios**:

1. **Given** an authenticated user on the dashboard, **When** they click "New Note", **Then** they see a split-pane editor with a text input area and a preview pane.
2. **Given** a user in the note editor, **When** they type markdown syntax (e.g., `# Heading`, `**bold**`, `- list item`), **Then** the preview pane updates in real-time showing the rendered HTML.
3. **Given** a user editing a note, **When** they save the note with a title, **Then** the note is persisted and appears in their notes list.
4. **Given** a user viewing their notes list, **When** they click on an existing note, **Then** the note opens in the editor with content loaded and live preview active.
5. **Given** a user editing an existing note, **When** they modify the content and save, **Then** the changes are persisted.

---

### User Story 3 - Browse and Manage Notes (Priority: P3)

An authenticated user wants to browse their collection of notes and manage them by deleting notes they no longer need.

**Why this priority**: Organization and cleanup capabilities are important for long-term usability but secondary to the core create/edit workflow.

**Independent Test**: Can be fully tested by viewing the notes list, verifying only the user's own notes appear, and successfully deleting a note. Delivers note organization functionality.

**Acceptance Scenarios**:

1. **Given** an authenticated user with multiple notes, **When** they navigate to the dashboard, **Then** they see a list of all their notes with titles and last-modified dates.
2. **Given** an authenticated user viewing their notes list, **When** they search or filter notes, **Then** the list updates to show only matching notes.
3. **Given** a user viewing a note in the list, **When** they click the delete action and confirm, **Then** the note is permanently removed from their collection.
4. **Given** a user (User A) with notes, **When** another user (User B) is logged in, **Then** User B cannot see or access User A's notes.

---

### Edge Cases

- What happens when a user tries to save a note exceeding 2 MiB?
  - The system rejects the save and displays the error message: "Text size limit exceeds 2 MiB."
- What happens when a user's session expires while editing?
  - The system prompts re-authentication and preserves unsaved content in browser storage for recovery.
- How does the system handle network errors during save?
  - The system displays an error notification and retains the content locally, allowing retry.
- What happens when a user tries to access a note URL belonging to another user?
  - The system returns an access denied error without revealing the note exists.
- What happens if social login provider is unavailable?
  - The system displays the error message: "[Provider Name] auth provider is not available. Try again later."
- What happens if browser local storage is unavailable or full?
  - Draft recovery is disabled and the user is notified that unsaved content cannot be preserved.
- What happens when a user saves a note that was deleted elsewhere (e.g., another tab)?
  - The system prompts the user to confirm: discard the unsaved content, or create a new note with the current content.
- What happens when the same email exists with a different auth provider?
  - The system enforces one authentication method per email. Users cannot link multiple providers to the same email.
- What happens if a user denies required OAuth scopes (email, profile)?
  - Access is denied and the user is informed that the required permissions were not granted.
- What happens when multiple users/tabs edit the same note concurrently?
  - The system follows last-save-wins semantics. No conflict resolution is provided in MVP.

## Requirements

### Functional Requirements

#### Authentication

- **FR-001**: System MUST allow users to authenticate via GitHub OAuth (required scopes: email, profile)
- **FR-002**: System MUST allow users to authenticate via Google OAuth (required scopes: email, profile)
- **FR-003**: System MUST allow users to register and authenticate with email and password
- **FR-004**: System MUST create a user session upon successful authentication with a TTL of 1 week
- **FR-005**: System MUST allow users to sign out and terminate their session
- **FR-018**: System MUST validate email format during registration
- **FR-019**: System MUST enforce password strength requirements (minimum 8 characters)
- **FR-020**: System MUST enforce one authentication method per email address (no provider linking)
- **FR-021**: System MUST deny access if user does not grant required OAuth scopes (email, profile)

#### Notes Management

- **FR-006**: System MUST allow authenticated users to create new markdown notes
- **FR-007**: System MUST allow authenticated users to edit their own notes
- **FR-008**: System MUST allow authenticated users to delete their own notes
- **FR-009**: System MUST display a list of notes belonging to the authenticated user
- **FR-012**: System MUST enforce a maximum note size of 2 MiB (2,097,152 bytes)
- **FR-013**: System MUST prevent users from accessing, viewing, or modifying notes belonging to other users
- **FR-014**: System MUST persist notes between sessions
- **FR-015**: System MUST display note title and last-modified date in the notes list
- **FR-017**: System MUST provide confirmation before deleting a note
- **FR-022**: System MUST follow last-save-wins semantics for concurrent edits (no conflict resolution in MVP)

#### Editor & Preview

- **FR-010**: System MUST provide a live preview pane that renders markdown as the user types
- **FR-011**: System MUST update the preview pane in real-time (within 200ms from keystroke to render-complete) during editing
- **FR-016**: System MUST support standard markdown syntax per CommonMark 0.31.2 (headings, bold, italic, lists, links, code blocks, images)
- **FR-023**: System MUST provide a toggleable "Syntax Help" reference panel that does not obstruct the editor
- **FR-024**: System MUST sanitize rendered markdown to prevent XSS attacks

#### User Experience

- **FR-025**: System MUST display a loading indicator (spinning wheel) during async operations (save, login, list fetch)
- **FR-026**: System MUST notify users when draft recovery is unavailable due to local storage limitations

#### Account Management

- **FR-027**: System MUST allow users to delete their own account from the profile section
- **FR-028**: System MUST require strong confirmation for account deletion (user must type "DELETE")
- **FR-029**: System MUST delete all user notes and credentials when account is deleted

### Non-Functional Requirements

- **NFR-001**: Password recovery is not available in MVP
- **NFR-002**: No API rate limiting in MVP
- **NFR-003**: Responsive design is preferred, but primary focus is desktop environment
- **NFR-004**: No WCAG accessibility compliance is guaranteed in MVP

### Key Entities

- **User**: Represents an authenticated individual. Key attributes: unique identifier, email address, display name, authentication method (GitHub/Google/email-password). A user owns zero or more notes.
- **Note**: Represents a markdown document. Key attributes: unique identifier, title, markdown content, created timestamp, last-modified timestamp. A note belongs to exactly one user.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Users can complete authentication (any method) in under 30 seconds, excluding OAuth provider consent screen time
- **SC-002**: Live preview updates are visible within 200ms of user input (keystroke to render-complete)
- **SC-003**: Users can create, save, and retrieve a note in under 1 minute
- **SC-004**: 100% of note access requests by non-owners are denied
- **SC-005**: System supports at least 100 concurrent users with response times remaining under 2x baseline (e.g., ≤400ms for preview operations)
- **SC-006**: Notes up to 2 MiB save successfully; notes exceeding 2 MiB are rejected with error: "Text size limit exceeds 2 MiB."

## Assumptions

- Users have modern web browsers with JavaScript enabled
- OAuth providers (GitHub, Google) maintain standard OAuth 2.0 flows
- Users have existing GitHub or Google accounts if choosing social login
- Standard markdown syntax follows CommonMark 0.31.2 specification
- Network connectivity is generally reliable (intermittent failures are edge cases)
- Browser local storage may be unavailable; draft recovery gracefully degrades with user notification

## MVP Scope Exclusions

The following features are explicitly excluded from MVP:

- Password recovery/reset functionality
- API rate limiting
- WCAG accessibility compliance
- Conflict resolution for concurrent edits
- Multiple authentication providers per email (account linking)
