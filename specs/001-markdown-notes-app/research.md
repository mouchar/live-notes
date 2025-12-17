# Research: Markdown Notes Application

**Feature**: 001-markdown-notes-app
**Date**: 2025-12-17

This document resolves all NEEDS CLARIFICATION items from the Technical Context and documents technology decisions.

## Authentication Architecture

### Decision: OAuth with fastapi-sso + JWT Cookies

**Rationale**:
- `fastapi-sso` provides simple integration for Google and GitHub OAuth
- JWT stored in HTTP-only cookies for session management
- `python-jose` for JWT encoding/decoding
- `pwdlib` for secure password hashing (email/password flow)

**Alternatives considered**:
- `Authlib`: More powerful but more complex; overkill for this use case
- `fastapi-users`: Full-featured but adds significant complexity
- Session-based auth with server-side storage: Requires Redis or database sessions; JWT simpler for stateless API

### Implementation Pattern

```python
# OAuth callback flow (from fastapi-sso docs)
from fastapi_sso.sso.google import GoogleSSO
from fastapi_sso.sso.github import GithubSSO
from jose import jwt

# After OAuth callback:
# 1. Verify with provider → get user info (email, name)
# 2. Create/update user in database
# 3. Generate JWT with user ID
# 4. Set JWT as HTTP-only cookie
# 5. Redirect to dashboard
```

### Password Authentication

- Use `pwdlib` with recommended settings for bcrypt hashing
- Minimum 8 characters (per FR-019)
- Email format validation (per FR-018)

## Frontend Testing Framework

### Decision: Vitest + React Testing Library

**Rationale**:
- Vitest is Vite-native, providing fast startup and HMR
- Jest-compatible API for familiar testing patterns
- React Testing Library encourages testing user behavior over implementation
- Out-of-box TypeScript and ESM support

**Alternatives considered**:
- Jest: Slower cold starts, requires additional configuration for ESM
- Cypress Component Testing: Better for E2E, heavier setup for unit tests

### Configuration

```typescript
// vite.config.ts
export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
})
```

## Markdown Rendering

### Decision: react-markdown

**Rationale**:
- Constitution specifies react-markdown
- Supports CommonMark (per assumption in spec)
- Safe by default (no dangerouslySetInnerHTML)
- Extensible with plugins (syntax highlighting, etc.)

### Live Preview Implementation

```tsx
// Debounce input to achieve <200ms perceived latency
import ReactMarkdown from 'react-markdown';
import { useDeferredValue } from 'react';

function Preview({ content }: { content: string }) {
  const deferredContent = useDeferredValue(content);
  return <ReactMarkdown>{deferredContent}</ReactMarkdown>;
}
```

## Database Schema Design

### Decision: SQLModel with SQLite

**Rationale**:
- Constitution mandates SQLModel + SQLite
- Type-safe ORM with Pydantic integration
- Single-file database simplifies development and testing
- Sufficient for 100 concurrent users target

### Schema Patterns

```python
# Base model pattern from SQLModel docs
class NoteBase(SQLModel):
    title: str = Field(max_length=255)
    content: str = Field(max_length=2_097_152)  # 2 MiB

class Note(NoteBase, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    created_at: datetime
    updated_at: datetime
```

## Session Management

### Decision: JWT in HTTP-only Cookies

**Rationale**:
- Stateless: No server-side session storage needed
- Secure: HTTP-only cookies prevent XSS access
- CSRF protection via SameSite cookie attribute
- 24-hour expiration with refresh capability

**Implementation**:
```python
response.set_cookie(
    key="token",
    value=jwt_token,
    httponly=True,
    secure=True,  # HTTPS only in production
    samesite="lax",
    max_age=86400,  # 24 hours
)
```

## Draft Recovery (Edge Case)

### Decision: Browser localStorage

**Rationale**:
- Per spec: "Browser local storage is available for draft recovery"
- Simple implementation without backend changes
- Covers session timeout edge case (SC-007: 95% recovery rate)

**Implementation**:
```typescript
// Auto-save draft every 5 seconds
useEffect(() => {
  const timer = setInterval(() => {
    localStorage.setItem(`draft-${noteId}`, content);
  }, 5000);
  return () => clearInterval(timer);
}, [content, noteId]);
```

## Docker Compose Setup

### Decision: Two-service architecture

**Services**:
1. `backend`: FastAPI with uvicorn
2. `frontend`: Node.js dev server (Vite) or nginx (production)

**Development workflow**:
```yaml
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    volumes: ["./backend:/app"]
    environment:
      - DATABASE_URL=sqlite:///./data/notes.db

  frontend:
    build: ./frontend
    ports: ["3000:3000"]
    volumes: ["./frontend:/app"]
    depends_on: [backend]
```

## Security Considerations

### CORS Configuration
- Allow frontend origin only
- Credentials: true (for cookies)

### Rate Limiting
- Consider adding for auth endpoints (not in MVP scope)

### Input Validation
- Max note size: 2 MiB (enforced at API and frontend)
- Email format validation
- Password strength validation

## Open Questions (Resolved)

| Question | Resolution |
|----------|------------|
| OAuth library choice | fastapi-sso (simple, supports GitHub + Google) |
| JWT vs session storage | JWT in HTTP-only cookies |
| Frontend test framework | Vitest + React Testing Library |
| Password hashing | pwdlib (FastAPI recommended) |
| Draft persistence | Browser localStorage |
