/**
 * Editor page with split pane layout and live preview.
 */

import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { NoteEditor } from '../components/NoteEditor'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { notesApi, Note } from '../services/notes'

export function Editor() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNewNote = !id || id === 'new'

  const [note, setNote] = useState<Note | null>(null)
  const [isLoading, setIsLoading] = useState(!isNewNote)
  const [error, setError] = useState<string | null>(null)

  // Load existing note
  useEffect(() => {
    if (isNewNote) return

    const loadNote = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const data = await notesApi.get(parseInt(id!, 10))
        setNote(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load note')
      } finally {
        setIsLoading(false)
      }
    }

    loadNote()
  }, [id, isNewNote])

  const handleSave = async (title: string, content: string) => {
    if (isNewNote) {
      // Create new note
      const newNote = await notesApi.create({ title, content })
      setNote(newNote)
      // Update URL without full navigation
      window.history.replaceState(null, '', `/notes/${newNote.id}`)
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
          initialTitle={note?.title || ''}
          initialContent={note?.content || ''}
          onSave={handleSave}
          onCancel={handleCancel}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
