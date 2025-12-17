/**
 * Tests for ProtectedRoute component.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { ProtectedRoute } from '../../src/components/ProtectedRoute'
import { AuthProvider, useAuth } from '../../src/contexts/AuthContext'

// Mock the API
vi.mock('../../src/services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    postForm: vi.fn(),
  },
  ApiError: class ApiError extends Error {
    constructor(public status: number, public detail: string) {
      super(detail)
    }
  },
}))

const ProtectedContent = () => <div>Protected Content</div>
const LoginPage = () => <div>Login Page</div>

const renderWithRouter = (initialRoute: string, mockAuthState?: 'authenticated' | 'loading') => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/protected"
            element={
              <ProtectedRoute>
                <ProtectedContent />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows loading state while checking authentication', async () => {
    const { api } = await import('../../src/services/api')
    // Simulate slow API response
    ;(api.get as ReturnType<typeof vi.fn>).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(null), 1000))
    )

    renderWithRouter('/protected')

    // Should show loading initially - use findBy for async
    await waitFor(() => {
      expect(screen.queryByRole('status')).toBeInTheDocument()
    }, { timeout: 100 })
  })

  it('redirects to login when not authenticated', async () => {
    const { api, ApiError } = await import('../../src/services/api')
    ;(api.get as ReturnType<typeof vi.fn>).mockRejectedValue(
      new ApiError(401, 'Not authenticated')
    )

    renderWithRouter('/protected')

    await waitFor(() => {
      expect(screen.getByText('Login Page')).toBeInTheDocument()
    })
  })

  it('renders children when authenticated', async () => {
    const { api } = await import('../../src/services/api')
    ;(api.get as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: 1,
      email: 'test@example.com',
      display_name: 'Test User',
      auth_provider: 'email',
      created_at: new Date().toISOString(),
    })

    renderWithRouter('/protected')

    await waitFor(() => {
      expect(screen.getByText('Protected Content')).toBeInTheDocument()
    })
  })
})
