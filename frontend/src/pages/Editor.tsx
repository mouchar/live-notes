/**
 * Editor page with split pane layout and live preview.
 * Includes draft auto-save to localStorage for recovery (T063).
 */

import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { NoteEditor } from '../components/NoteEditor'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { notesApi, Note } from '../services/notes'

const DRAFT_STORAGE_KEY = 'live-notes-draft'

interface Draft {
  title: string
  content: string
  savedAt: number
}

/**
 * Check if localStorage is available (FR-026).
 */
function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__storage_test__'
    localStorage.setItem(testKey, testKey)
    localStorage.removeItem(testKey)
    return true
  } catch {
    return false
  }
}

/**
 * Save draft to localStorage.
 */
function saveDraft(title: string, content: string): void {
  if (!isLocalStorageAvailable()) return
  try {
    const draft: Draft = { title, content, savedAt: Date.now() }
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft))
  } catch {
    // Storage full or unavailable, silently fail
  }
}

/**
 * Load draft from localStorage.
 */
function loadDraft(): Draft | null {
  if (!isLocalStorageAvailable()) return null
  try {
    const stored = localStorage.getItem(DRAFT_STORAGE_KEY)
    if (!stored) return null
    return JSON.parse(stored) as Draft
  } catch {
    return null
  }
}

/**
 * Clear draft from localStorage.
 */
function clearDraft(): void {
  if (!isLocalStorageAvailable()) return
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY)
  } catch {
    // Silently fail
  }
}

export function Editor() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNewNote = !id || id === 'new'

  const [note, setNote] = useState<Note | null>(null)
  const [isLoading, setIsLoading] = useState(!isNewNote)
  const [error, setError] = useState<string | null>(null)
  const [showDraftPrompt, setShowDraftPrompt] = useState(false)
  const [pendingDraft, setPendingDraft] = useState<Draft | null>(null)
  const [initialTitle, setInitialTitle] = useState('')
  const [initialContent, setInitialContent] = useState('')
  const [storageAvailable] = useState(isLocalStorageAvailable)

  // Check for existing draft on mount (for new notes only)
  useEffect(() => {
    if (!isNewNote) return

    const draft = loadDraft()
    if (draft && (draft.title || draft.content)) {
      setPendingDraft(draft)
      setShowDraftPrompt(true)
    }
  }, [isNewNote])

  // Load existing note
  useEffect(() => {
    if (isNewNote) return

    const loadNote = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const data = await notesApi.get(parseInt(id!, 10))
        setNote(data)
        setInitialTitle(data.title)
        setInitialContent(data.content)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load note')
      } finally {
        setIsLoading(false)
      }
    }

    loadNote()
  }, [id, isNewNote])

  // Handle draft restoration
  const handleRestoreDraft = useCallback(() => {
    if (pendingDraft) {
      setInitialTitle(pendingDraft.title)
      setInitialContent(pendingDraft.content)
    }
    setShowDraftPrompt(false)
    setPendingDraft(null)
  }, [pendingDraft])

  // Handle draft dismissal
  const handleDiscardDraft = useCallback(() => {
    clearDraft()
    setShowDraftPrompt(false)
    setPendingDraft(null)
  }, [])

  // Auto-save draft for new notes (debounced in NoteEditor)
  const handleDraftChange = useCallback((title: string, content: string) => {
    if (isNewNote) {
      saveDraft(title, content)
    }
  }, [isNewNote])

  const handleSave = async (title: string, content: string) => {
    if (isNewNote) {
      // Create new note
      const newNote = await notesApi.create({ title, content })
      setNote(newNote)
      // Clear draft after successful save
      clearDraft()
      // Update URL without full navigation
      window.history.replaceState(null, '', `/notes/${newNote.id}/edit`)
    } else if (note) {
      // Update existing note
      const updatedNote = await notesApi.update(note.id, { title, content })
      setNote(updatedNote)
    }
  }

  const handleCancel = () => {
    navigate('/dashboard')
  }

  if (isLoading) {
    return (
      <div className="h-screen bg-zinc-900 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-screen bg-zinc-900 flex flex-col items-center justify-center">
        <p className="text-red-400 mb-4">{error}</p>
        <Link
          to="/dashboard"
          className="px-4 py-2 text-sm font-medium text-zinc-100 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-950">
      {/* Draft Recovery Prompt */}
      {showDraftPrompt && pendingDraft && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span className="text-sm text-amber-200">
                Unsaved draft found from {new Date(pendingDraft.savedAt).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRestoreDraft}
                className="px-3 py-1.5 text-sm font-medium text-amber-900 bg-amber-400 rounded hover:bg-amber-300 transition-colors"
              >
                Restore Draft
              </button>
              <button
                onClick={handleDiscardDraft}
                className="px-3 py-1.5 text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* localStorage Warning (FR-026) */}
      {!storageAvailable && isNewNote && (
        <div className="bg-zinc-800 border-b border-zinc-700 px-6 py-2">
          <p className="text-xs text-zinc-400">
            <span className="text-amber-400">⚠</span> Draft auto-save is unavailable. Your browser's local storage is disabled or full.
          </p>
        </div>
      )}

      {/* Navigation bar */}
      <nav className="flex items-center px-6 py-3 border-b border-zinc-800 bg-zinc-950">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          <span className="text-sm">Dashboard</span>
        </Link>
      </nav>

      {/* Editor */}
      <div className="flex-1 overflow-hidden">
        <NoteEditor
          initialTitle={initialTitle || note?.title || ''}
          initialContent={initialContent || note?.content || ''}
          onSave={handleSave}
          onCancel={handleCancel}
          onDraftChange={handleDraftChange}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
