# Quickstart: Markdown Notes Application

## Prerequisites

- Docker and Docker Compose
- (For OAuth) GitHub OAuth App credentials
- (For OAuth) Google OAuth App credentials

## Quick Start

1. **Clone and navigate to the project**:
   ```bash
   cd live-notes
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your OAuth credentials
   ```

3. **Start the application**:
   ```bash
   docker compose up
   ```

4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

## Environment Configuration

Create a `.env` file in the project root:

```env
# =============================================================================
# Application Settings
# =============================================================================
SECRET_KEY=your-secret-key-at-least-32-characters-long
DATABASE_URL=sqlite:///./data/notes.db

# =============================================================================
# OAuth Credentials (Optional - for social login)
# =============================================================================

# GitHub OAuth
# Create at: https://github.com/settings/developers
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Google OAuth
# Create at: https://console.cloud.google.com/apis/credentials
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# =============================================================================
# URLs
# =============================================================================
BACKEND_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
```

## Development Setup (Without Docker)

### Backend

```bash
cd backend

# Create virtual environment (Python 3.13+)
python -m venv .venv
source .venv/bin/activate  # Linux/macOS
# .venv\Scripts\activate   # Windows

# Install dependencies
pip install -e ".[dev]"

# Run development server
uvicorn src.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

## Running Tests

### Backend Tests

```bash
cd backend
uv run pytest
```

### Frontend Tests

```bash
cd frontend
npm test
```

## OAuth Setup Guides

### GitHub OAuth App

1. Go to https://github.com/settings/developers
2. Click "New OAuth App"
3. Fill in:
   - Application name: `Live Notes (Dev)`
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:8000/auth/github/callback`
4. Copy Client ID and Client Secret to `.env`

### Google OAuth App

1. Go to https://console.cloud.google.com/apis/credentials
2. Create a new OAuth 2.0 Client ID
3. Configure consent screen (External, for testing)
4. Add authorized redirect URI: `http://localhost:8000/auth/google/callback`
5. Copy Client ID and Client Secret to `.env`

## Project Structure

```
live-notes/
├── backend/
│   ├── src/
│   │   ├── main.py          # FastAPI app
│   │   ├── models/          # SQLModel models
│   │   ├── services/        # Business logic
│   │   └── api/             # Route handlers
│   ├── tests/
│   └── pyproject.toml
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   └── services/        # API client
│   ├── tests/
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## Troubleshooting

### "OAuth callback URL mismatch"
Ensure your OAuth app's callback URL matches exactly:
- GitHub: `http://localhost:8000/auth/github/callback`
- Google: `http://localhost:8000/auth/google/callback`

### "CORS error"
Check that `FRONTEND_URL` in `.env` matches the URL you're accessing the frontend from.

### "Database locked"
SQLite allows only one writer at a time. Ensure only one backend instance is running.

### "Module not found"
Run `pip install -e .` in the backend directory or `npm install` in frontend.

## API Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Email/password login |
| POST | `/auth/register` | Register new account |
| GET | `/auth/google/login` | Google OAuth redirect |
| GET | `/auth/github/login` | GitHub OAuth redirect |
| POST | `/auth/logout` | End session |
| GET | `/auth/me` | Current user info |
| DELETE | `/users/me` | Delete account (requires confirmation) |
| GET | `/notes` | List notes |
| POST | `/notes` | Create note |
| GET | `/notes/{id}` | Get note |
| PATCH | `/notes/{id}` | Update note |
| DELETE | `/notes/{id}` | Delete note |

See full API documentation at http://localhost:8000/docs when running.
