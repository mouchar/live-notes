<!--
╔══════════════════════════════════════════════════════════════════════════════╗
║                          SYNC IMPACT REPORT                                  ║
╠══════════════════════════════════════════════════════════════════════════════╣
║ Version Change: N/A → 1.0.0 (Initial ratification)                           ║
║                                                                              ║
║ Modified Principles: None (initial creation)                                 ║
║                                                                              ║
║ Added Sections:                                                              ║
║   - Core Principles (3): Test-First Development, Simplicity,                 ║
║     Observability/Logging                                                    ║
║   - Technology Standards                                                     ║
║   - Development Workflow                                                     ║
║   - Governance                                                               ║
║                                                                              ║
║ Removed Sections: None                                                       ║
║                                                                              ║
║ Templates Status:                                                            ║
║   - .specify/templates/plan-template.md ✅ Compatible                        ║
║   - .specify/templates/spec-template.md ✅ Compatible                        ║
║   - .specify/templates/tasks-template.md ✅ Compatible                       ║
║                                                                              ║
║ Follow-up TODOs: None                                                        ║
╚══════════════════════════════════════════════════════════════════════════════╝
-->

# Live Notes Constitution

## Core Principles

### I. Test-First Development (NON-NEGOTIABLE)

All feature development MUST follow Test-Driven Development (TDD):

- Tests MUST be written before implementation code
- Implementation MUST NOT begin until tests for all use cases are written and approved
- Tests MUST fail before implementation (Red phase)
- Implementation MUST make tests pass with minimal code (Green phase)
- Code MUST be refactored only after tests pass (Refactor phase)
- A feature is complete ONLY when all associated tests pass

**Rationale**: Writing tests first ensures requirements are understood, prevents scope creep, and guarantees testable code by design.

### II. Simplicity

Development MUST follow YAGNI (You Aren't Gonna Need It) principles:

- Dependencies MUST be minimal and use modern, actively maintained packages
- Code MUST emphasize clarity and readability over premature optimization
- Backend and frontend concerns MUST be cleanly separated
- All public functions and classes MUST include docstrings
- Complex logic MUST include explanatory comments
- README documentation MUST be provided for setup and usage
- Example `.env` files MUST be provided when environment configuration is required

**Rationale**: Simple code is easier to understand, maintain, debug, and extend. Complexity must be justified.

### III. Observability/Logging

All components MUST be observable and debuggable:

- Backend services MUST implement structured logging
- API endpoints MUST log request/response metadata (excluding sensitive data)
- Errors MUST be logged with sufficient context for debugging
- Log levels MUST be used appropriately (DEBUG, INFO, WARNING, ERROR)
- Frontend MUST report errors to console with actionable context

**Rationale**: Observable systems enable rapid debugging, performance analysis, and issue resolution in development and production.

## Technology Standards

| Layer | Technology | Version/Notes |
|-------|------------|---------------|
| **Backend** | FastAPI | Python 3.13+ |
| **Frontend** | React | With TailwindCSS, react-markdown |
| **Database** | SQLite | Via SQLModel ORM |
| **API Format** | REST | JSON payloads |
| **Runtime** | Docker Compose | Containerized services |

**Constraints**:

- All backend code MUST target Python 3.13 or higher
- Database access MUST use SQLModel for type-safe queries
- API responses MUST return valid JSON with appropriate HTTP status codes
- Frontend styling MUST use TailwindCSS utility classes
- Markdown rendering MUST use react-markdown library
- Local development MUST be reproducible via `docker compose up`

## Development Workflow

### Test-First Cycle

1. **Specification**: Define acceptance criteria and edge cases
2. **Test Creation**: Write tests covering all use cases (tests MUST fail initially)
3. **Approval Gate**: Tests reviewed and approved before implementation begins
4. **Implementation**: Write minimal code to pass tests
5. **Verification**: All tests MUST pass
6. **Refactor**: Clean up code while maintaining passing tests
7. **Completion**: Feature is complete ONLY when all tests pass

### Quality Gates

- Pull requests MUST include tests for new functionality
- Code reviews MUST verify test coverage before approval
- CI pipeline MUST run all tests; merge blocked on failure
- No "TODO: add tests later" comments allowed in merged code

### Design Standards

- Separation of concerns between backend API and frontend UI
- Clear module boundaries with documented interfaces
- Prefer explicit over implicit behavior
- Avoid premature abstraction; refactor when patterns emerge

## Governance

This constitution supersedes all other development practices for the Live Notes project.

**Amendment Process**:

1. Proposed changes MUST be documented with rationale
2. Impact on existing code MUST be assessed
3. Migration plan MUST be provided for breaking changes
4. Version MUST be incremented per semantic versioning:
   - MAJOR: Principle removal or incompatible redefinition
   - MINOR: New principle or section added
   - PATCH: Clarifications and non-semantic refinements

**Compliance**:

- All pull requests MUST verify adherence to Core Principles
- Code reviews MUST check Technology Standards compliance
- Complexity beyond these standards MUST be justified in writing

**Version**: 1.0.0 | **Ratified**: 2025-12-17 | **Last Amended**: 2025-12-17
