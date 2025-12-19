/**
 * Tests for NotesList component (T068).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { NotesList } from '../../src/components/NotesList'

// Mock the notes API
vi.mock('../../src/services/notes', () => ({
  notesApi: {
    list: vi.fn(),
    delete: vi.fn(),
  },
}))

const mockNotes = [
  {
    id: 1,
    title: 'First Note',
    updated_at: new Date().toISOString(),
  },
  {
    id: 2,
    title: 'Second Note',
    updated_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
  },
  {
    id: 3,
    title: 'Third Note',
    updated_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
  },
]

const renderNotesList = (props = {}) => {
  const defaultProps = {
    onCreateNew: vi.fn(),
  }
  return render(
    <BrowserRouter>
      <NotesList {...defaultProps} {...props} />
    </BrowserRouter>
  )
}

describe('NotesList', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('loading state', () => {
    it('shows loading spinner while fetching notes', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve([]), 100))
      )

      renderNotesList()

      expect(screen.getByRole('status')).toBeInTheDocument()
    })
  })

  describe('empty state', () => {
    it('shows empty state message when no notes', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue([])

      renderNotesList()

      await waitFor(() => {
        expect(screen.getByText(/no notes yet/i)).toBeInTheDocument()
      })
    })

    it('shows create button in empty state', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue([])
      const onCreateNew = vi.fn()

      renderNotesList({ onCreateNew })

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /create note/i })).toBeInTheDocument()
      })
    })

    it('calls onCreateNew when create button is clicked in empty state', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue([])
      const onCreateNew = vi.fn()

      renderNotesList({ onCreateNew })

      await waitFor(() => {
        const createButton = screen.getByRole('button', { name: /create note/i })
        fireEvent.click(createButton)
      })

      expect(onCreateNew).toHaveBeenCalledTimes(1)
    })
  })

  describe('notes display', () => {
    it('renders list of notes', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue(mockNotes)

      renderNotesList()

      await waitFor(() => {
        expect(screen.getByText('First Note')).toBeInTheDocument()
        expect(screen.getByText('Second Note')).toBeInTheDocument()
        expect(screen.getByText('Third Note')).toBeInTheDocument()
      })
    })

    it('renders note cards as links', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue(mockNotes)

      renderNotesList()

      await waitFor(() => {
        const links = screen.getAllByRole('link')
        expect(links.some(link => link.getAttribute('href') === '/notes/1/edit')).toBe(true)
        expect(links.some(link => link.getAttribute('href') === '/notes/2/edit')).toBe(true)
      })
    })

    it('displays relative time for updated_at', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue(mockNotes)

      renderNotesList()

      await waitFor(() => {
        // Should show relative times like "Just now", "1h ago", "1d ago"
        expect(screen.getByText(/just now/i)).toBeInTheDocument()
      })
    })
  })

  describe('delete functionality (FR-017)', () => {
    it('shows delete button on note card hover', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue(mockNotes)

      renderNotesList()

      await waitFor(() => {
        // Delete buttons should exist (hidden by default, shown on hover via CSS)
        const deleteButtons = screen.getAllByTitle(/delete note/i)
        expect(deleteButtons.length).toBeGreaterThan(0)
      })
    })

    it('shows confirmation on first delete click', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue(mockNotes)

      renderNotesList()

      await waitFor(() => {
        const deleteButton = screen.getAllByTitle(/delete note/i)[0]
        fireEvent.click(deleteButton)
      })

      // Should show confirm and cancel buttons
      expect(screen.getByTitle(/confirm delete/i)).toBeInTheDocument()
      expect(screen.getByTitle(/cancel/i)).toBeInTheDocument()
    })

    it('deletes note on confirmation', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue(mockNotes)
      ;(notesApi.delete as ReturnType<typeof vi.fn>).mockResolvedValue(undefined)

      renderNotesList()

      await waitFor(() => {
        const deleteButton = screen.getAllByTitle(/delete note/i)[0]
        fireEvent.click(deleteButton)
      })

      // Click confirm
      const confirmButton = screen.getByTitle(/confirm delete/i)
      fireEvent.click(confirmButton)

      await waitFor(() => {
        expect(notesApi.delete).toHaveBeenCalledWith(1)
      })
    })

    it('removes note from list after deletion', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue(mockNotes)
      ;(notesApi.delete as ReturnType<typeof vi.fn>).mockResolvedValue(undefined)

      renderNotesList()

      await waitFor(() => {
        expect(screen.getByText('First Note')).toBeInTheDocument()
      })

      // Delete first note
      const deleteButton = screen.getAllByTitle(/delete note/i)[0]
      fireEvent.click(deleteButton)
      const confirmButton = screen.getByTitle(/confirm delete/i)
      fireEvent.click(confirmButton)

      await waitFor(() => {
        expect(screen.queryByText('First Note')).not.toBeInTheDocument()
      })
    })

    it('cancels delete on cancel button click', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockResolvedValue(mockNotes)

      renderNotesList()

      await waitFor(() => {
        const deleteButton = screen.getAllByTitle(/delete note/i)[0]
        fireEvent.click(deleteButton)
      })

      // Click cancel
      const cancelButton = screen.getByTitle(/cancel/i)
      fireEvent.click(cancelButton)

      // Delete button should be back
      await waitFor(() => {
        expect(screen.queryByTitle(/confirm delete/i)).not.toBeInTheDocument()
      })
    })
  })

  describe('error handling', () => {
    it('shows error message when fetch fails', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockRejectedValue(
        new Error('Network error')
      )

      renderNotesList()

      await waitFor(() => {
        expect(screen.getByText(/network error/i)).toBeInTheDocument()
      })
    })

    it('shows retry button on error', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>).mockRejectedValue(
        new Error('Failed to load')
      )

      renderNotesList()

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
      })
    })

    it('retries fetch on retry button click', async () => {
      const { notesApi } = await import('../../src/services/notes')
      ;(notesApi.list as ReturnType<typeof vi.fn>)
        .mockRejectedValueOnce(new Error('Failed'))
        .mockResolvedValueOnce(mockNotes)

      renderNotesList()

      await waitFor(() => {
        const retryButton = screen.getByRole('button', { name: /retry/i })
        fireEvent.click(retryButton)
      })

      await waitFor(() => {
        expect(screen.getByText('First Note')).toBeInTheDocument()
      })
    })
  })
})
