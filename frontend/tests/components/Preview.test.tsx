/**
 * Tests for markdown preview in NoteEditor component (T051).
 * Tests the live preview pane that renders markdown using react-markdown.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { NoteEditor } from '../../src/components/NoteEditor'

describe('NoteEditor Preview', () => {
  const mockOnSave = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    mockOnSave.mockResolvedValue(undefined)
  })

  const renderEditor = (props = {}) => {
    return render(
      <NoteEditor
        onSave={mockOnSave}
        {...props}
      />
    )
  }

  describe('preview pane rendering', () => {
    it('renders preview pane header', () => {
      renderEditor()
      expect(screen.getByText(/preview/i)).toBeInTheDocument()
    })

    it('renders markdown pane header', () => {
      renderEditor()
      expect(screen.getByText(/markdown/i)).toBeInTheDocument()
    })

    it('shows placeholder when content is empty', () => {
      renderEditor()
      expect(screen.getByText(/your preview will appear here/i)).toBeInTheDocument()
    })
  })

  describe('live markdown preview', () => {
    it('renders plain text content', () => {
      renderEditor({ initialContent: 'Hello World' })
      expect(screen.getByText('Hello World')).toBeInTheDocument()
    })

    it('renders headings', () => {
      renderEditor({ initialContent: '# Heading 1' })
      const heading = screen.getByRole('heading', { level: 1 })
      expect(heading).toHaveTextContent('Heading 1')
    })

    it('renders second level headings', () => {
      renderEditor({ initialContent: '## Heading 2' })
      const heading = screen.getByRole('heading', { level: 2 })
      expect(heading).toHaveTextContent('Heading 2')
    })

    it('renders bold text', () => {
      renderEditor({ initialContent: '**bold text**' })
      const boldElement = screen.getByText('bold text')
      expect(boldElement.tagName).toBe('STRONG')
    })

    it('renders italic text', () => {
      renderEditor({ initialContent: '*italic text*' })
      const italicElement = screen.getByText('italic text')
      expect(italicElement.tagName).toBe('EM')
    })

    it('renders links', () => {
      renderEditor({ initialContent: '[Example](https://example.com)' })
      const link = screen.getByRole('link', { name: 'Example' })
      expect(link).toHaveAttribute('href', 'https://example.com')
    })

    it('renders unordered lists', () => {
      renderEditor({ initialContent: '- Item 1\n- Item 2' })
      const list = screen.getByRole('list')
      expect(list.tagName).toBe('UL')
      expect(screen.getByText('Item 1')).toBeInTheDocument()
      expect(screen.getByText('Item 2')).toBeInTheDocument()
    })

    it('renders ordered lists', () => {
      renderEditor({ initialContent: '1. First\n2. Second' })
      const list = screen.getByRole('list')
      expect(list.tagName).toBe('OL')
    })

    it('renders code blocks', () => {
      renderEditor({ initialContent: '```\ncode block\n```' })
      const codeBlock = screen.getByText('code block')
      expect(codeBlock.closest('pre')).toBeInTheDocument()
    })

    it('renders inline code', () => {
      renderEditor({ initialContent: 'Use `inline code` here' })
      const inlineCode = screen.getByText('inline code')
      expect(inlineCode.tagName).toBe('CODE')
    })

    it('renders blockquotes', () => {
      renderEditor({ initialContent: '> This is a quote' })
      const blockquote = screen.getByText('This is a quote')
      expect(blockquote.closest('blockquote')).toBeInTheDocument()
    })
  })

  describe('live update on typing', () => {
    it('updates preview when content changes', async () => {
      renderEditor()
      const contentArea = screen.getByPlaceholderText(/start writing/i)

      fireEvent.change(contentArea, { target: { value: '# New Heading' } })

      await waitFor(() => {
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('New Heading')
      })
    })

    it('removes placeholder when content is added', async () => {
      renderEditor()
      const contentArea = screen.getByPlaceholderText(/start writing/i)

      fireEvent.change(contentArea, { target: { value: 'Some content' } })

      await waitFor(() => {
        expect(screen.queryByText(/your preview will appear here/i)).not.toBeInTheDocument()
      })
    })

    it('shows placeholder again when content is cleared', async () => {
      renderEditor({ initialContent: 'Initial' })
      const contentArea = screen.getByPlaceholderText(/start writing/i)

      fireEvent.change(contentArea, { target: { value: '' } })

      await waitFor(() => {
        expect(screen.getByText(/your preview will appear here/i)).toBeInTheDocument()
      })
    })
  })

  describe('XSS prevention (FR-024)', () => {
    it('does not render raw HTML tags', () => {
      renderEditor({ initialContent: '<script>alert("xss")</script>' })
      // Script tags should not be rendered as actual scripts
      expect(screen.queryByText('alert("xss")')).not.toBeInTheDocument()
    })

    it('does not render onclick handlers', () => {
      renderEditor({ initialContent: '<div onclick="alert(1)">Click me</div>' })
      // The onclick should not be functional
      const element = screen.queryByText('Click me')
      if (element) {
        expect(element).not.toHaveAttribute('onclick')
      }
    })

    it('sanitizes dangerous href attributes', () => {
      renderEditor({ initialContent: '[Click](javascript:alert(1))' })
      const link = screen.queryByRole('link', { name: 'Click' })
      if (link) {
        expect(link.getAttribute('href')).not.toContain('javascript:')
      }
    })
  })

  describe('performance', () => {
    it('renders large content without issues', () => {
      const largeContent = Array(100).fill('# Heading\n\nParagraph content here.\n\n').join('')
      renderEditor({ initialContent: largeContent })

      // Should render multiple headings
      const headings = screen.getAllByRole('heading', { level: 1 })
      expect(headings.length).toBeGreaterThan(0)
    })
  })
})
