/**
 * Tests for NoteEditor component (T050).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { NoteEditor } from '../../src/components/NoteEditor'

describe('NoteEditor', () => {
  const mockOnSave = vi.fn()
  const mockOnCancel = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    mockOnSave.mockResolvedValue(undefined)
  })

  const renderEditor = (props = {}) => {
    return render(
      <NoteEditor
        onSave={mockOnSave}
        onCancel={mockOnCancel}
        {...props}
      />
    )
  }

  describe('rendering', () => {
    it('renders title input', () => {
      renderEditor()
      expect(screen.getByPlaceholderText(/note title/i)).toBeInTheDocument()
    })

    it('renders content textarea', () => {
      renderEditor()
      expect(screen.getByPlaceholderText(/start writing/i)).toBeInTheDocument()
    })

    it('renders save button', () => {
      renderEditor()
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument()
    })

    it('renders cancel button when onCancel is provided', () => {
      renderEditor()
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
    })

    it('renders with initial title', () => {
      renderEditor({ initialTitle: 'Test Note' })
      expect(screen.getByDisplayValue('Test Note')).toBeInTheDocument()
    })

    it('renders with initial content', () => {
      renderEditor({ initialContent: '# Hello World' })
      expect(screen.getByDisplayValue('# Hello World')).toBeInTheDocument()
    })
  })

  describe('user interactions', () => {
    it('updates title on input change', () => {
      renderEditor()
      const titleInput = screen.getByPlaceholderText(/note title/i)

      fireEvent.change(titleInput, { target: { value: 'New Title' } })

      expect(screen.getByDisplayValue('New Title')).toBeInTheDocument()
    })

    it('updates content on textarea change', () => {
      renderEditor()
      const contentArea = screen.getByPlaceholderText(/start writing/i)

      fireEvent.change(contentArea, { target: { value: '# Markdown content' } })

      expect(screen.getByDisplayValue('# Markdown content')).toBeInTheDocument()
    })

    it('calls onCancel when cancel button is clicked', () => {
      renderEditor()
      const cancelButton = screen.getByRole('button', { name: /cancel/i })

      fireEvent.click(cancelButton)

      expect(mockOnCancel).toHaveBeenCalledTimes(1)
    })

    it('calls onSave with title and content when save is clicked', async () => {
      renderEditor()
      const titleInput = screen.getByPlaceholderText(/note title/i)
      const contentArea = screen.getByPlaceholderText(/start writing/i)
      const saveButton = screen.getByRole('button', { name: /save/i })

      fireEvent.change(titleInput, { target: { value: 'My Note' } })
      fireEvent.change(contentArea, { target: { value: 'Content here' } })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith('My Note', 'Content here')
      })
    })
  })

  describe('validation', () => {
    it('disables save button when title is empty', () => {
      renderEditor()
      const saveButton = screen.getByRole('button', { name: /save/i })

      expect(saveButton).toBeDisabled()
    })

    it('enables save button when title has content', () => {
      renderEditor({ initialTitle: 'Test' })
      const saveButton = screen.getByRole('button', { name: /save/i })

      expect(saveButton).not.toBeDisabled()
    })

    it('shows error when trying to save without title', async () => {
      renderEditor()
      const contentArea = screen.getByPlaceholderText(/start writing/i)

      fireEvent.change(contentArea, { target: { value: 'Some content' } })
      // Try to trigger save via keyboard shortcut
      fireEvent.keyDown(window, { key: 's', ctrlKey: true })

      await waitFor(() => {
        expect(screen.getByText(/title is required/i)).toBeInTheDocument()
      })
    })
  })

  describe('status indicators', () => {
    it('shows unsaved indicator when content changes', async () => {
      renderEditor({ initialTitle: 'Test' })
      const contentArea = screen.getByPlaceholderText(/start writing/i)

      fireEvent.change(contentArea, { target: { value: 'New content' } })

      await waitFor(() => {
        expect(screen.getByText(/unsaved/i)).toBeInTheDocument()
      })
    })

    it('shows saving indicator during save', async () => {
      mockOnSave.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
      renderEditor({ initialTitle: 'Test' })

      const saveButton = screen.getByRole('button', { name: /save/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/saving/i)).toBeInTheDocument()
      })
    })

    it('shows saved indicator after successful save', async () => {
      renderEditor({ initialTitle: 'Test' })
      const contentArea = screen.getByPlaceholderText(/start writing/i)

      fireEvent.change(contentArea, { target: { value: 'Updated' } })

      const saveButton = screen.getByRole('button', { name: /save/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/saved/i)).toBeInTheDocument()
      })
    })
  })

  describe('keyboard shortcuts', () => {
    it('saves on Ctrl+S', async () => {
      renderEditor({ initialTitle: 'Test' })

      fireEvent.keyDown(window, { key: 's', ctrlKey: true })

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalled()
      })
    })

    it('saves on Cmd+S (Mac)', async () => {
      renderEditor({ initialTitle: 'Test' })

      fireEvent.keyDown(window, { key: 's', metaKey: true })

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalled()
      })
    })
  })

  describe('loading state', () => {
    it('disables inputs when loading', () => {
      renderEditor({ isLoading: true })

      expect(screen.getByPlaceholderText(/note title/i)).toBeDisabled()
      expect(screen.getByPlaceholderText(/start writing/i)).toBeDisabled()
    })

    it('disables buttons when loading', () => {
      renderEditor({ isLoading: true, initialTitle: 'Test' })

      expect(screen.getByRole('button', { name: /save/i })).toBeDisabled()
      expect(screen.getByRole('button', { name: /cancel/i })).toBeDisabled()
    })
  })

  describe('error handling', () => {
    it('displays error message when save fails', async () => {
      mockOnSave.mockRejectedValue(new Error('Save failed'))
      renderEditor({ initialTitle: 'Test' })

      const saveButton = screen.getByRole('button', { name: /save/i })
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/save failed/i)).toBeInTheDocument()
      })
    })
  })
})
