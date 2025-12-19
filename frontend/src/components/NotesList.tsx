/**
 * Notes list component for dashboard.
 */

import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { notesApi, NoteListItem } from '../services/notes'
import { LoadingSpinner } from './LoadingSpinner'

interface NotesListProps {
  onCreateNew: () => void
  searchQuery?: string
}

interface NoteCardProps {
  note: NoteListItem
  onDelete: (id: number) => void
}

/**
 * Format relative time (e.g., "2 hours ago").
 */
function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString()
}

/**
 * Individual note card with delete option.
 */
function NoteCard({ note, onDelete }: NoteCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true)
      return
    }

    setIsDeleting(true)
    try {
      await notesApi.delete(note.id)
      onDelete(note.id)
    } catch (err) {
      console.error('Failed to delete note:', err)
    } finally {
      setIsDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  const handleCancelDelete = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowDeleteConfirm(false)
  }

  return (
    <Link
      to={`/notes/${note.id}/edit`}
      className="group relative p-5 bg-zinc-800/50 rounded-xl border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800 transition-all"
    >
      <h3 className="font-medium text-zinc-100 group-hover:text-emerald-400 transition-colors truncate pr-8">
        {note.title}
      </h3>
      <p className="mt-2 text-sm text-zinc-500">{formatRelativeTime(note.updated_at)}</p>

      {/* Delete button */}
      <div className="absolute top-4 right-4">
        {showDeleteConfirm ? (
          <div className="flex items-center gap-1">
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="p-1.5 text-red-400 hover:bg-red-500/20 rounded transition-colors"
              title="Confirm delete"
            >
              {isDeleting ? (
                <LoadingSpinner size="sm" />
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </button>
            <button
              onClick={handleCancelDelete}
              className="p-1.5 text-zinc-400 hover:bg-zinc-700 rounded transition-colors"
              title="Cancel"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        ) : (
          <button
            onClick={handleDelete}
            className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-700 rounded opacity-0 group-hover:opacity-100 transition-all"
            title="Delete note"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        )}
      </div>
    </Link>
  )
}

/**
 * Notes list with loading, empty states, and search filtering.
 */
export function NotesList({ onCreateNew, searchQuery = '' }: NotesListProps) {
  const [notes, setNotes] = useState<NoteListItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchNotes = async (search?: string) => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await notesApi.list({ search })
      setNotes(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes')
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch notes on mount and when search query changes
  useEffect(() => {
    // Debounce search to avoid too many API calls
    const timer = setTimeout(() => {
      fetchNotes(searchQuery || undefined)
    }, searchQuery ? 300 : 0) // Immediate fetch on initial load, debounce on search

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleNoteDeleted = useCallback((deletedId: number) => {
    setNotes((prev) => prev.filter((n) => n.id !== deletedId))
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-400 mb-4">{error}</p>
        <button
          onClick={fetchNotes}
          className="px-4 py-2 text-sm font-medium text-zinc-100 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  if (notes.length === 0) {
    // Different message for search with no results vs empty notes list
    if (searchQuery) {
      return (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-zinc-800 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-zinc-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-zinc-100 mb-2">
            No notes found
          </h3>
          <p className="text-zinc-500">
            No notes match "{searchQuery}"
          </p>
        </div>
      )
    }

    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-zinc-800 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-zinc-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-zinc-100 mb-2">
          No notes yet
        </h3>
        <p className="text-zinc-500 mb-6">
          Create your first note to get started
        </p>
        <button
          onClick={onCreateNew}
          className="px-6 py-3 text-sm font-medium text-zinc-900 bg-emerald-400 rounded-lg hover:bg-emerald-300 transition-colors"
        >
          Create Note
        </button>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} onDelete={handleNoteDeleted} />
      ))}
    </div>
  )
}

export default NotesList
