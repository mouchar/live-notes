# Tasks: Markdown Notes Application

**Input**: Design documents from `/specs/001-markdown-notes-app/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/api.yaml ✓

**Tests**: Included per constitution requirement (Test-First Development - NON-NEGOTIABLE)

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths included in descriptions

## Path Conventions

- **Backend**: `backend/src/`, `backend/tests/`
- **Frontend**: `frontend/src/`, `frontend/tests/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project directory structure per plan.md (backend/, frontend/, docker-compose.yml)
- [ ] T002 [P] Initialize backend Python project with pyproject.toml (FastAPI, SQLModel, fastapi-sso, python-jose, pwdlib)
- [ ] T003 [P] Initialize frontend React project with package.json (React, TailwindCSS, react-markdown, Vitest)
- [ ] T004 [P] Create .env.example with OAuth and database configuration template
- [ ] T005 [P] Create docker-compose.yml for development environment
- [ ] T006 [P] Configure backend linting/formatting (ruff) in pyproject.toml
- [ ] T007 [P] Configure frontend linting/formatting (ESLint, Prettier) in frontend/
- [ ] T008 [P] Configure TailwindCSS in frontend/tailwind.config.js
- [ ] T009 [P] Configure Vitest in frontend/vite.config.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T010 Create backend configuration module in backend/src/config.py (env vars, settings)
- [ ] T011 Create database setup with SQLModel in backend/src/db.py
- [ ] T012 [P] Create User model in backend/src/models/user.py (per data-model.md)
- [ ] T013 [P] Create Note model in backend/src/models/note.py (per data-model.md)
- [ ] T014 Create models __init__.py exporting all models in backend/src/models/__init__.py
- [ ] T015 Create FastAPI application entry in backend/src/main.py (CORS, routers, startup)
- [ ] T016 [P] Create API dependencies module in backend/src/api/deps.py (get_current_user, get_db)
- [ ] T017 [P] Create structured logging configuration in backend/src/main.py
- [ ] T018 [P] Create backend test fixtures in backend/tests/conftest.py
- [ ] T019 [P] Create frontend API client base in frontend/src/services/api.ts
- [ ] T020 [P] Create frontend auth context/provider in frontend/src/contexts/AuthContext.tsx
- [ ] T021 [P] Create LoadingSpinner component in frontend/src/components/LoadingSpinner.tsx (FR-025)
- [ ] T021a [P] Frontend test for LoadingSpinner component in frontend/tests/components/LoadingSpinner.test.tsx
- [ ] T022 Create App.tsx with routing structure in frontend/src/App.tsx
- [ ] T023 Create main.tsx entry point in frontend/src/main.tsx

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - User Authentication (Priority: P1) 🎯 MVP

**Goal**: Users can sign in via GitHub, Google, or email/password and access their authenticated session.

**Independent Test**: Complete authentication flows for all three methods, verify session creation, test logout.

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T024 [P] [US1] Contract test for POST /auth/register in backend/tests/contract/test_auth_register.py
- [ ] T025 [P] [US1] Contract test for POST /auth/login in backend/tests/contract/test_auth_login.py
- [ ] T026 [P] [US1] Contract test for POST /auth/logout in backend/tests/contract/test_auth_logout.py
- [ ] T027 [P] [US1] Contract test for GET /auth/me in backend/tests/contract/test_auth_me.py
- [ ] T028 [P] [US1] Unit test for auth service in backend/tests/unit/test_auth_service.py
- [ ] T029 [P] [US1] Integration test for email registration flow in backend/tests/integration/test_auth_email.py
- [ ] T030 [P] [US1] Frontend test for Login page in frontend/tests/components/Login.test.tsx
- [ ] T030a [P] [US1] Frontend test for ProtectedRoute component in frontend/tests/components/ProtectedRoute.test.tsx

### Implementation for User Story 1

- [ ] T031 [US1] Implement JWT token utilities in backend/src/services/auth.py (create_token, verify_token, TTL: 1 week per FR-004)
- [ ] T032 [US1] Implement password hashing with pwdlib in backend/src/services/auth.py
- [ ] T032a [US1] Implement email format validation in backend/src/services/auth.py (FR-018)
- [ ] T032b [US1] Implement password strength validation (min 8 chars) in backend/src/services/auth.py (FR-019)
- [ ] T033 [US1] Implement user service (create, get_by_email, get_by_provider) in backend/src/services/users.py
- [ ] T033a [US1] Add duplicate email check across auth methods in backend/src/services/users.py (FR-020)
- [ ] T034 [US1] Implement email/password registration endpoint in backend/src/api/auth.py (POST /auth/register)
- [ ] T035 [US1] Implement email/password login endpoint in backend/src/api/auth.py (POST /auth/login)
- [ ] T036 [US1] Implement logout endpoint in backend/src/api/auth.py (POST /auth/logout)
- [ ] T037 [US1] Implement current user endpoint in backend/src/api/auth.py (GET /auth/me)
- [ ] T038 [US1] Implement GitHub OAuth endpoints in backend/src/api/auth.py (GET /auth/github/login, /callback)
- [ ] T039 [US1] Implement Google OAuth endpoints in backend/src/api/auth.py (GET /auth/google/login, /callback)
- [ ] T039a [US1] Add OAuth scope validation and error response for denied scopes in backend/src/api/auth.py (FR-021)
- [ ] T039b [US1] Add frontend error display for OAuth scope denial in frontend/src/pages/Login.tsx (FR-021)
- [ ] T040 [P] [US1] Create Login page component in frontend/src/pages/Login.tsx
- [ ] T041 [P] [US1] Create Register page component in frontend/src/pages/Register.tsx
- [ ] T042 [US1] Create auth service helpers in frontend/src/services/auth.ts (login, register, logout, getMe)
- [ ] T043 [US1] Implement protected route wrapper in frontend/src/components/ProtectedRoute.tsx
- [ ] T044 [US1] Add authentication routes to frontend/src/App.tsx
- [ ] T045 [US1] Create Landing page with auth options in frontend/src/pages/Landing.tsx

**Checkpoint**: User Story 1 complete - users can authenticate via all three methods

---

## Phase 4: User Story 2 - Create and Edit Notes with Live Preview (Priority: P2)

**Goal**: Authenticated users can create notes with real-time markdown preview and edit existing notes.

**Independent Test**: Create new note, type markdown, verify live preview updates, save note, reopen and verify persistence.

### Tests for User Story 2

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T046 [P] [US2] Contract test for POST /notes in backend/tests/contract/test_notes_create.py
- [ ] T047 [P] [US2] Contract test for GET /notes/{id} in backend/tests/contract/test_notes_get.py
- [ ] T048 [P] [US2] Contract test for PATCH /notes/{id} in backend/tests/contract/test_notes_update.py
- [ ] T049 [P] [US2] Unit test for notes service in backend/tests/unit/test_notes_service.py
- [ ] T050 [P] [US2] Frontend test for Editor component in frontend/tests/components/Editor.test.tsx
- [ ] T051 [P] [US2] Frontend test for Preview component in frontend/tests/components/Preview.test.tsx
- [ ] T051a [P] [US2] Frontend test for SyntaxHelp component in frontend/tests/components/SyntaxHelp.test.tsx

### Implementation for User Story 2

- [ ] T052 [US2] Implement notes service (create, get, update) in backend/src/services/notes.py
- [ ] T053 [US2] Implement create note endpoint in backend/src/api/notes.py (POST /notes)
- [ ] T054 [US2] Implement get note endpoint in backend/src/api/notes.py (GET /notes/{id})
- [ ] T055 [US2] Implement update note endpoint in backend/src/api/notes.py (PATCH /notes/{id})
- [ ] T056 [US2] Add note size validation (2 MiB limit) in backend/src/api/notes.py (FR-012)
- [ ] T057 [US2] Add ownership validation (403 for non-owners) in backend/src/api/notes.py (FR-013)
- [ ] T058 [P] [US2] Create markdown Editor component in frontend/src/components/Editor.tsx
- [ ] T059 [P] [US2] Create live Preview component with react-markdown in frontend/src/components/Preview.tsx (FR-024 XSS-safe)
- [ ] T060 [P] [US2] Create SyntaxHelp component in frontend/src/components/SyntaxHelp.tsx (FR-023)
- [ ] T061 [US2] Create notes API service in frontend/src/services/notes.ts
- [ ] T062 [US2] Create Editor page with split pane layout in frontend/src/pages/Editor.tsx
- [ ] T063 [US2] Implement draft auto-save to localStorage in frontend/src/pages/Editor.tsx (edge case recovery)
- [ ] T064 [US2] Add editor routes to frontend/src/App.tsx (/notes/new, /notes/:id/edit)

**Checkpoint**: User Story 2 complete - users can create and edit notes with live preview

---

## Phase 5: User Story 3 - Browse and Manage Notes (Priority: P3)

**Goal**: Authenticated users can browse their notes list and delete notes they no longer need.

**Independent Test**: View notes list, verify only own notes shown, search/filter notes, delete a note with confirmation.

### Tests for User Story 3

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T065 [P] [US3] Contract test for GET /notes in backend/tests/contract/test_notes_list.py
- [ ] T066 [P] [US3] Contract test for DELETE /notes/{id} in backend/tests/contract/test_notes_delete.py
- [ ] T067 [P] [US3] Integration test for notes isolation in backend/tests/integration/test_notes_isolation.py
- [ ] T068 [P] [US3] Frontend test for NotesList component in frontend/tests/components/NotesList.test.tsx
- [ ] T069 [P] [US3] Frontend test for Dashboard page in frontend/tests/components/Dashboard.test.tsx

### Implementation for User Story 3

- [ ] T070 [US3] Implement list notes with filtering in backend/src/services/notes.py
- [ ] T071 [US3] Implement delete note in backend/src/services/notes.py
- [ ] T072 [US3] Implement list notes endpoint in backend/src/api/notes.py (GET /notes with search, sort, pagination)
- [ ] T073 [US3] Implement delete note endpoint in backend/src/api/notes.py (DELETE /notes/{id})
- [ ] T074 [P] [US3] Create NotesList component in frontend/src/components/NotesList.tsx
- [ ] T075 [P] [US3] Create delete confirmation dialog in frontend/src/components/DeleteConfirmDialog.tsx (FR-017)
- [ ] T076 [US3] Create Dashboard page with notes list in frontend/src/pages/Dashboard.tsx
- [ ] T077 [US3] Add dashboard route to frontend/src/App.tsx
- [ ] T078 [US3] Implement search/filter UI in frontend/src/pages/Dashboard.tsx

**Checkpoint**: User Story 3 complete - users can browse, search, and delete notes

---

## Phase 6: Account Management

**Goal**: Users can view profile and delete their account with all data.

**Independent Test**: View profile info, initiate account deletion with "DELETE" confirmation, verify cascade delete.

### Tests for Account Management

- [ ] T079 [P] Contract test for DELETE /users/me in backend/tests/contract/test_users_delete.py
- [ ] T080 [P] Frontend test for Profile page in frontend/tests/components/Profile.test.tsx

### Implementation for Account Management

- [ ] T081 Implement account deletion service in backend/src/services/users.py (cascade delete notes)
- [ ] T082 Implement delete account endpoint in backend/src/api/users.py (DELETE /users/me with confirmation)
- [ ] T083 [P] Create Profile page in frontend/src/pages/Profile.tsx (FR-027)
- [ ] T084 [P] Create account deletion confirmation UI in frontend/src/pages/Profile.tsx (FR-028)
- [ ] T085 Add profile route to frontend/src/App.tsx

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final integration, error handling, and documentation

- [ ] T086 [P] Add error boundary component in frontend/src/components/ErrorBoundary.tsx
- [ ] T087 [P] Add network error handling/retry UI in frontend/src/components/ErrorNotification.tsx
- [ ] T088 [P] Add localStorage unavailable notification (FR-026) in frontend/src/pages/Editor.tsx
- [ ] T089 Create README.md with project overview and setup instructions
- [ ] T090 Create Dockerfile for backend in backend/Dockerfile
- [ ] T091 Create Dockerfile for frontend in frontend/Dockerfile
- [ ] T092 Verify docker-compose.yml works end-to-end
- [ ] T093 Run quickstart.md validation (manual test all scenarios)
- [ ] T094 Code cleanup and final linting pass

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational
- **User Story 2 (Phase 4)**: Depends on Foundational (can run parallel to US1 if staffed)
- **User Story 3 (Phase 5)**: Depends on Foundational (can run parallel to US1/US2 if staffed)
- **Account Management (Phase 6)**: Depends on US1 (authentication required)
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: No dependencies on other stories - delivers auth MVP
- **User Story 2 (P2)**: No dependencies on other stories - independently testable with auth
- **User Story 3 (P3)**: No dependencies on other stories - independently testable with auth

### Within Each User Story

1. Tests MUST be written and FAIL before implementation
2. Backend models → services → endpoints
3. Frontend components → pages → integration
4. Core implementation before integration

### Parallel Opportunities

**Phase 1 - All [P] tasks can run in parallel:**
- T002, T003, T004, T005, T006, T007, T008, T009

**Phase 2 - Models and config in parallel:**
- T012, T013 (models)
- T016, T017, T018, T019, T020, T021 (infrastructure)

**Phase 3 (US1) - Tests in parallel, then implementation:**
- T024, T025, T026, T027, T028, T029, T030 (all tests)
- T040, T041 (frontend pages)

**Phase 4 (US2) - Tests in parallel, then implementation:**
- T046, T047, T048, T049, T050, T051 (all tests)
- T058, T059, T060 (frontend components)

**Phase 5 (US3) - Tests in parallel, then implementation:**
- T065, T066, T067, T068, T069 (all tests)
- T074, T075 (frontend components)

---

## Parallel Example: User Story 2

```bash
# Launch all tests for US2 together:
T046: "Contract test for POST /notes in backend/tests/contract/test_notes_create.py"
T047: "Contract test for GET /notes/{id} in backend/tests/contract/test_notes_get.py"
T048: "Contract test for PATCH /notes/{id} in backend/tests/contract/test_notes_update.py"
T049: "Unit test for notes service in backend/tests/unit/test_notes_service.py"
T050: "Frontend test for Editor component in frontend/tests/components/Editor.test.tsx"
T051: "Frontend test for Preview component in frontend/tests/components/Preview.test.tsx"

# After tests written, launch parallel components:
T058: "Create markdown Editor component in frontend/src/components/Editor.tsx"
T059: "Create live Preview component with react-markdown in frontend/src/components/Preview.tsx"
T060: "Create SyntaxHelp component in frontend/src/components/SyntaxHelp.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (Authentication)
4. **STOP and VALIDATE**: Test all auth flows independently
5. Deploy/demo if ready - users can sign in!

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy (Auth MVP!)
3. Add User Story 2 → Test independently → Deploy (Notes MVP!)
4. Add User Story 3 → Test independently → Deploy (Full notes management)
5. Add Account Management → Test independently → Deploy (Complete feature)
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Auth - highest priority)
   - Developer B: User Story 2 (Editor - core value)
   - Developer C: User Story 3 (List management)
3. Stories complete and integrate independently
4. Account Management after US1 merges (depends on auth)

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Constitution requires Test-First Development - all test tasks must complete before implementation tasks in each phase
