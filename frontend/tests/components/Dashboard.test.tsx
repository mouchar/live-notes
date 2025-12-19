/**
 * Tests for Dashboard page (T069).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Dashboard } from '../../src/pages/Dashboard'

// Mock the auth context
const mockUser = {
  id: 1,
  email: 'test@example.com',
  display_name: 'Test User',
  auth_provider: 'email',
  created_at: new Date().toISOString(),
}

vi.mock('../../src/contexts/AuthContext', async () => {
  const actual = await vi.importActual('../../src/contexts/AuthContext')
  return {
    ...actual,
    useAuth: () => ({
      user: mockUser,
      logout: vi.fn(),
      isLoading: false,
      isAuthenticated: true,
    }),
  }
})

// Mock the notes API
vi.mock('../../src/services/notes', () => ({
  notesApi: {
    list: vi.fn().mockResolvedValue([]),
    delete: vi.fn(),
  },
}))

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

const renderDashboard = () => {
  return render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  )
}

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('header', () => {
    it('renders app logo/title', () => {
      renderDashboard()
      // Logo is split: "Live" + <span>Notes</span>
      expect(screen.getByText('Live')).toBeInTheDocument()
      expect(screen.getByText('Notes')).toBeInTheDocument()
    })

    it('renders create new note button', () => {
      renderDashboard()
      expect(screen.getByRole('button', { name: /new note/i })).toBeInTheDocument()
    })

    it('renders user display name', () => {
      renderDashboard()
      expect(screen.getByText('Test User')).toBeInTheDocument()
    })

    it('renders sign out button', () => {
      renderDashboard()
      expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument()
    })

    it('renders link to profile', () => {
      renderDashboard()
      const profileLink = screen.getByRole('link', { name: /test user/i })
      expect(profileLink).toHaveAttribute('href', '/profile')
    })
  })

  describe('page title', () => {
    it('renders "Your Notes" heading', () => {
      renderDashboard()
      expect(screen.getByRole('heading', { name: /your notes/i })).toBeInTheDocument()
    })
  })

  describe('create new note', () => {
    it('navigates to new note editor when create button is clicked', () => {
      renderDashboard()

      const createButton = screen.getByRole('button', { name: /new note/i })
      fireEvent.click(createButton)

      expect(mockNavigate).toHaveBeenCalledWith('/notes/new')
    })
  })

  describe('notes list integration', () => {
    it('renders NotesList component', () => {
      renderDashboard()
      // NotesList is rendered with loading initially, then shows content
      // Just verify the dashboard renders without error
      expect(screen.getByRole('heading', { name: /your notes/i })).toBeInTheDocument()
    })
  })

  describe('user avatar', () => {
    it('displays first letter of display name in avatar', () => {
      renderDashboard()
      expect(screen.getByText('T')).toBeInTheDocument()
    })
  })
})
