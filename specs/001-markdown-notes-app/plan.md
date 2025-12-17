# Implementation Plan: Markdown Notes Application

**Branch**: `001-markdown-notes-app` | **Date**: 2025-12-17 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-markdown-notes-app/spec.md`

## Summary

Build a web-based Markdown notes application with user authentication (GitHub, Google, email/password), CRUD operations for notes, and real-time Markdown preview. The system uses a Python FastAPI backend with SQLite storage and a React frontend with TailwindCSS styling. Includes account self-deletion, XSS-safe markdown rendering, and loading state indicators.

## Technical Context

**Language/Version**: Python 3.13+ (backend), TypeScript/JavaScript (frontend)
**Primary Dependencies**: FastAPI, SQLModel, fastapi-sso, python-jose, pwdlib (backend); React, TailwindCSS, react-markdown (frontend)
**Storage**: SQLite via SQLModel ORM
**Testing**: pytest (backend), Vitest + React Testing Library (frontend)
**Target Platform**: Docker Compose (containerized web application)
**Project Type**: web (frontend + backend)
**Performance Goals**: Live preview <200ms latency (keystroke to render-complete), authentication <30s (excluding OAuth consent), 100 concurrent users with ≤2x baseline response times
**Constraints**: Max note size 2 MiB (2,097,152 bytes), session-based authentication with JWT cookies (TTL: 1 week)
**Scale/Scope**: 100 concurrent users, single SQLite database
**Markdown Spec**: CommonMark 0.31.2

### OAuth Configuration

| Provider | Required Scopes | Purpose |
|----------|-----------------|---------|
| GitHub | `user:email`, `read:user` | Email address, display name |
| Google | `email`, `profile` | Email address, display name |

**Scope Enforcement**: If user denies required scopes, authentication is rejected.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Test-First Development (NON-NEGOTIABLE) ✅

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| Tests written before implementation | ✅ Will comply | Task breakdown will include test-first phases |
| Tests must fail initially (Red phase) | ✅ Will comply | CI pipeline will verify |
| Minimal code to pass (Green phase) | ✅ Will comply | Code review checklist |
| Refactor after tests pass | ✅ Will comply | Refactor phase in workflow |

### II. Simplicity ✅

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| Minimal dependencies | ✅ Compliant | Using constitution-specified stack only |
| Clarity over optimization | ✅ Will comply | No premature optimization |
| Backend/frontend separation | ✅ Compliant | Separate directories, REST API boundary |
| Docstrings on public functions | ✅ Will comply | Linting enforced |
| README documentation | ✅ Will comply | quickstart.md provided |
| Example .env files | ✅ Will comply | .env.example for OAuth credentials |

### III. Observability/Logging ✅

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| Structured logging (backend) | ✅ Will comply | Python `logging` with JSON formatter |
| API request/response logging | ✅ Will comply | FastAPI middleware |
| Error logging with context | ✅ Will comply | Exception handlers |
| Appropriate log levels | ✅ Will comply | DEBUG/INFO/WARNING/ERROR |
| Frontend error reporting | ✅ Will comply | Console logging with context |

### Technology Standards ✅

| Standard | Status | Notes |
|----------|--------|-------|
| FastAPI (Python 3.13+) | ✅ | Backend framework |
| React + TailwindCSS + react-markdown | ✅ | Frontend stack |
| SQLite via SQLModel | ✅ | Database layer |
| REST JSON API | ✅ | API format |
| Docker Compose | ✅ | Deployment |

**Gate Status**: ✅ PASSED - All constitution requirements satisfied or planned for compliance.

## Project Structure

### Documentation (this feature)

```text
specs/001-markdown-notes-app/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (OpenAPI specs)
│   └── api.yaml
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 output (NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── main.py              # FastAPI application entry
│   ├── config.py            # Configuration and settings
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py          # User model
│   │   └── note.py          # Note model
│   ├── services/
│   │   ├── __init__.py
│   │   ├── auth.py          # Authentication service
│   │   ├── notes.py         # Notes CRUD service
│   │   └── users.py         # User management (account deletion)
│   ├── api/
│   │   ├── __init__.py
│   │   ├── auth.py          # Auth endpoints
│   │   ├── notes.py         # Notes endpoints
│   │   ├── users.py         # User endpoints (profile, account deletion)
│   │   └── deps.py          # Dependencies (current user, etc.)
│   └── db.py                # Database setup
└── tests/
    ├── conftest.py
    ├── unit/
    ├── integration/
    └── contract/

frontend/
├── src/
│   ├── components/
│   │   ├── Editor.tsx       # Markdown editor component
│   │   ├── Preview.tsx      # Live preview component (XSS-safe)
│   │   ├── NotesList.tsx    # Notes listing
│   │   ├── SyntaxHelp.tsx   # Toggleable markdown syntax reference (FR-023)
│   │   ├── LoadingSpinner.tsx # Loading indicator (FR-025)
│   │   └── Auth/            # Auth components
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Editor.tsx
│   │   └── Profile.tsx      # Account management + deletion (FR-027)
│   ├── services/
│   │   ├── api.ts           # API client
│   │   └── auth.ts          # Auth helpers
│   ├── App.tsx
│   └── main.tsx
├── tests/
│   └── components/
├── index.html
├── vite.config.ts
├── tailwind.config.js
└── package.json

docker-compose.yml           # Development environment
.env.example                 # Environment template
README.md                    # Project documentation
```

**Structure Decision**: Web application structure with separate `backend/` and `frontend/` directories, connected via REST API. Docker Compose orchestrates both services for local development.

## MVP Scope Exclusions

Per spec, the following are explicitly excluded from MVP:

- Password recovery/reset functionality (NFR-001)
- API rate limiting (NFR-002)
- WCAG accessibility compliance (NFR-004)
- Conflict resolution for concurrent edits (last-save-wins only, FR-022)
- Multiple authentication providers per email / account linking (FR-020)

## Complexity Tracking

> No violations requiring justification. All choices align with constitution requirements.

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| Auth library | fastapi-sso + python-jose | Simple OAuth integration, JWT for sessions |
| Database | SQLite | Sufficient for 100 users, simpler than PostgreSQL |
| Frontend testing | Vitest | Modern, fast, Vite-native |
| XSS Prevention | react-markdown with sanitization | FR-024 requirement, no raw HTML rendering |
| Account deletion | Hard delete with cascade | FR-029, no soft delete complexity |
