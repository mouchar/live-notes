# Live Notes

A beautiful Markdown notes application with real-time preview.

## Features

- ✏️ **Write in Markdown** - Use familiar syntax to format your notes
- 👁️ **Live Preview** - See formatted notes instantly as you type
- 🔒 **Secure Auth** - Email/password or OAuth (GitHub, Google)
- 📱 **Responsive** - Works on desktop and mobile

## Quick Start

### With Docker (Recommended)

```bash
# Clone and enter directory
cd live-notes

# Copy and configure environment
cp .env.example .env
# Edit .env with your settings (at minimum, set SECRET_KEY)

# Start services
docker compose up -d

# Open in browser
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000/docs
```

### Without Docker

#### Backend

```bash
cd backend

# Install dependencies (requires Python 3.12+ and uv)
uv sync

# Run development server
uv run uvicorn src.main:app --reload
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

## Development

### Running Tests

```bash
# Backend tests
cd backend
uv run pytest

# Frontend tests
cd frontend
npm run test
```

### Project Structure

```
live-notes/
├── backend/           # Python FastAPI backend
│   ├── src/
│   │   ├── api/       # API endpoints
│   │   ├── models/    # SQLModel models
│   │   ├── services/  # Business logic
│   │   └── main.py    # App entry point
│   └── tests/         # Backend tests
├── frontend/          # React frontend
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/      # Page components
│   │   ├── contexts/   # React contexts
│   │   └── services/   # API client
│   └── tests/          # Frontend tests
└── specs/             # Project specifications
```

## Tech Stack

### Backend
- FastAPI (Python 3.12+)
- SQLModel + SQLite
- python-jose (JWT)
- pwdlib (password hashing)

### Frontend
- React 19
- TailwindCSS
- react-markdown
- Vitest + React Testing Library

## Environment Variables

See `.env.example` for all available configuration options.

## License

MIT
