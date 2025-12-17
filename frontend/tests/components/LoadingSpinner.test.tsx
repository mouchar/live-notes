/**
 * Tests for LoadingSpinner component.
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LoadingSpinner, LoadingOverlay } from '../../src/components/LoadingSpinner'

describe('LoadingSpinner', () => {
  it('renders with default props', () => {
    render(<LoadingSpinner />)
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('renders with custom label', () => {
    render(<LoadingSpinner label="Please wait..." />)
    expect(screen.getByLabelText('Please wait...')).toBeInTheDocument()
    expect(screen.getByText('Please wait...')).toBeInTheDocument()
  })

  it('applies small size class', () => {
    render(<LoadingSpinner size="sm" />)
    const spinner = screen.getByRole('status').querySelector('div')
    expect(spinner).toHaveClass('h-4', 'w-4')
  })

  it('applies medium size class', () => {
    render(<LoadingSpinner size="md" />)
    const spinner = screen.getByRole('status').querySelector('div')
    expect(spinner).toHaveClass('h-8', 'w-8')
  })

  it('applies large size class', () => {
    render(<LoadingSpinner size="lg" />)
    const spinner = screen.getByRole('status').querySelector('div')
    expect(spinner).toHaveClass('h-12', 'w-12')
  })
})

describe('LoadingOverlay', () => {
  it('renders with default label', () => {
    render(<LoadingOverlay />)
    // There are two elements with "Loading...": sr-only span and visible paragraph
    expect(screen.getAllByText('Loading...')).toHaveLength(2)
  })

  it('renders with custom label', () => {
    render(<LoadingOverlay label="Saving..." />)
    expect(screen.getAllByText('Saving...')).toHaveLength(2)
  })

  it('renders spinner with large size', () => {
    render(<LoadingOverlay />)
    const spinner = screen.getByRole('status').querySelector('div')
    expect(spinner).toHaveClass('h-12', 'w-12')
  })
})
