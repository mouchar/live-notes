/**
 * Tests for SyntaxHelp component (T051a).
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SyntaxHelp } from '../../src/components/SyntaxHelp'

describe('SyntaxHelp', () => {
  const mockOnClose = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('when closed', () => {
    it('renders nothing when isOpen is false', () => {
      const { container } = render(<SyntaxHelp isOpen={false} onClose={mockOnClose} />)
      expect(container).toBeEmptyDOMElement()
    })
  })

  describe('when open', () => {
    it('renders the dialog', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('renders the header with title', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByText(/markdown syntax/i)).toBeInTheDocument()
    })

    it('renders close button', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument()
    })

    it('calls onClose when close button is clicked', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)

      fireEvent.click(screen.getByRole('button', { name: /close/i }))

      expect(mockOnClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('syntax items', () => {
    it('displays heading syntax', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByText('# Heading 1')).toBeInTheDocument()
      expect(screen.getByText('## Heading 2')).toBeInTheDocument()
    })

    it('displays text formatting syntax', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByText('**bold**')).toBeInTheDocument()
      expect(screen.getByText('*italic*')).toBeInTheDocument()
    })

    it('displays link syntax', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByText('[text](url)')).toBeInTheDocument()
    })

    it('displays code syntax', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByText('`code`')).toBeInTheDocument()
    })

    it('displays list syntax', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByText('- item')).toBeInTheDocument()
      expect(screen.getByText('1. item')).toBeInTheDocument()
    })

    it('displays blockquote syntax', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByText('> quote')).toBeInTheDocument()
    })
  })

  describe('tips section', () => {
    it('displays keyboard shortcut tip', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByText(/ctrl\+s/i)).toBeInTheDocument()
    })

    it('displays auto-save tip', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByText(/auto-save/i)).toBeInTheDocument()
    })
  })

  describe('footer', () => {
    it('contains link to CommonMark reference', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      const link = screen.getByRole('link', { name: /commonmark reference/i })
      expect(link).toHaveAttribute('href', 'https://commonmark.org/help/')
    })

    it('opens CommonMark link in new tab', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      const link = screen.getByRole('link', { name: /commonmark reference/i })
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    })
  })

  describe('accessibility', () => {
    it('has accessible dialog role', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-label', 'Markdown syntax help')
    })

    it('close button has accessible label', () => {
      render(<SyntaxHelp isOpen={true} onClose={mockOnClose} />)
      expect(screen.getByRole('button', { name: /close syntax help/i })).toBeInTheDocument()
    })
  })
})
