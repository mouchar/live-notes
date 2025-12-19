/**
 * Tests for Profile page component (T080).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Profile } from '../../src/pages/Profile'

// Mock user data
const mockUser = {
  id: 1,
  email: 'test@example.com',
  display_name: 'Test User',
  auth_provider: 'email',
  created_at: '2025-01-15T12:00:00Z',
}

// Mock auth context
const mockLogout = vi.fn()
vi.mock('../../src/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    logout: mockLogout,
    isLoading: false,
    isAuthenticated: true,
  }),
}))

// Mock API
vi.mock('../../src/services/api', () => ({
  api: {
    delete: vi.fn(),
  },
  ApiError: class ApiError extends Error {
    constructor(public status: number, public detail: string) {
      super(detail)
    }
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

const renderProfile = () => {
  return render(
    <MemoryRouter>
      <Profile />
    </MemoryRouter>
  )
}

describe('Profile', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('header', () => {
    it('renders back to notes link', () => {
      renderProfile()
      expect(screen.getByRole('link', { name: /back to notes/i })).toBeInTheDocument()
    })

    it('renders profile title', () => {
      renderProfile()
      expect(screen.getByText('Profile')).toBeInTheDocument()
    })
  })

  describe('account information (FR-027)', () => {
    it('displays user display name', () => {
      renderProfile()
      expect(screen.getByText('Test User')).toBeInTheDocument()
    })

    it('displays user email', () => {
      renderProfile()
      expect(screen.getByText('test@example.com')).toBeInTheDocument()
    })

    it('displays sign-in method', () => {
      renderProfile()
      expect(screen.getByText(/email/i)).toBeInTheDocument()
    })

    it('displays member since date', () => {
      renderProfile()
      // Date formatting may vary, just check that date is shown
      expect(screen.getByText(/member since/i)).toBeInTheDocument()
    })
  })

  describe('actions', () => {
    it('renders sign out button', () => {
      renderProfile()
      expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument()
    })

    it('calls logout when sign out is clicked', () => {
      renderProfile()

      fireEvent.click(screen.getByRole('button', { name: /sign out/i }))

      expect(mockLogout).toHaveBeenCalledTimes(1)
    })
  })

  describe('account deletion (FR-028)', () => {
    it('renders danger zone section', () => {
      renderProfile()
      expect(screen.getByText(/danger zone/i)).toBeInTheDocument()
    })

    it('renders delete account button', () => {
      renderProfile()
      expect(screen.getByRole('button', { name: /delete account/i })).toBeInTheDocument()
    })

    it('shows warning about permanent deletion', () => {
      renderProfile()
      expect(screen.getByText(/permanently remove/i)).toBeInTheDocument()
    })

    it('shows confirmation dialog when delete is clicked', () => {
      renderProfile()

      fireEvent.click(screen.getByRole('button', { name: /delete account/i }))

      expect(screen.getByText(/are you sure/i)).toBeInTheDocument()
    })

    it('shows confirm and cancel buttons in confirmation dialog', () => {
      renderProfile()

      fireEvent.click(screen.getByRole('button', { name: /delete account/i }))

      expect(screen.getByRole('button', { name: /yes, delete/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
    })

    it('hides confirmation when cancel is clicked', () => {
      renderProfile()

      fireEvent.click(screen.getByRole('button', { name: /delete account/i }))
      fireEvent.click(screen.getByRole('button', { name: /cancel/i }))

      expect(screen.queryByText(/are you sure/i)).not.toBeInTheDocument()
    })

    it('calls API to delete account when confirmed', async () => {
      const { api } = await import('../../src/services/api')
      ;(api.delete as ReturnType<typeof vi.fn>).mockResolvedValue(undefined)

      renderProfile()

      fireEvent.click(screen.getByRole('button', { name: /delete account/i }))
      fireEvent.click(screen.getByRole('button', { name: /yes, delete/i }))

      await waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith('/users/me')
      })
    })

    it('calls logout after successful deletion', async () => {
      const { api } = await import('../../src/services/api')
      ;(api.delete as ReturnType<typeof vi.fn>).mockResolvedValue(undefined)

      renderProfile()

      fireEvent.click(screen.getByRole('button', { name: /delete account/i }))
      fireEvent.click(screen.getByRole('button', { name: /yes, delete/i }))

      await waitFor(() => {
        expect(mockLogout).toHaveBeenCalled()
      })
    })

    it('navigates to home after successful deletion', async () => {
      const { api } = await import('../../src/services/api')
      ;(api.delete as ReturnType<typeof vi.fn>).mockResolvedValue(undefined)

      renderProfile()

      fireEvent.click(screen.getByRole('button', { name: /delete account/i }))
      fireEvent.click(screen.getByRole('button', { name: /yes, delete/i }))

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/', { replace: true })
      })
    })

    it('shows error message when deletion fails', async () => {
      const { api, ApiError } = await import('../../src/services/api')
      ;(api.delete as ReturnType<typeof vi.fn>).mockRejectedValue(
        new ApiError(400, 'Failed to delete account')
      )

      renderProfile()

      fireEvent.click(screen.getByRole('button', { name: /delete account/i }))
      fireEvent.click(screen.getByRole('button', { name: /yes, delete/i }))

      await waitFor(() => {
        expect(screen.getByText(/failed to delete account/i)).toBeInTheDocument()
      })
    })

    it('shows loading state during deletion', async () => {
      const { api } = await import('../../src/services/api')
      ;(api.delete as ReturnType<typeof vi.fn>).mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 100))
      )

      renderProfile()

      fireEvent.click(screen.getByRole('button', { name: /delete account/i }))
      fireEvent.click(screen.getByRole('button', { name: /yes, delete/i }))

      await waitFor(() => {
        expect(screen.getByText(/deleting/i)).toBeInTheDocument()
      })
    })
  })
})
