# Live Notes Backend

FastAPI backend for the Live Notes Markdown application.

## Development

### Prerequisites

- Python 3.13+
- [uv](https://docs.astral.sh/uv/) for dependency management

### Setup

```bash
# Install dependencies
uv sync

# Run development server
uv run uvicorn src.main:app --reload --port 8000
```

### Testing

```bash
uv run pytest
```

### Linting

```bash
uv run ruff check .
uv run ruff format .
```

## API Documentation

When running, visit http://localhost:8000/docs for interactive API documentation.
