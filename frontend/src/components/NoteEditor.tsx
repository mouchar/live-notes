/**
 * Note editor with live markdown preview.
 */

import { useState, useCallback, useEffect } from 'react'
import Markdown from 'react-markdown'
import { SyntaxHelp } from './SyntaxHelp'

interface NoteEditorProps {
  initialTitle?: string
  initialContent?: string
  onSave: (title: string, content: string) => Promise<void>
  onCancel?: () => void
  onDraftChange?: (title: string, content: string) => void
  isLoading?: boolean
  autoSaveDelay?: number
}

/**
 * Split-pane note editor with live markdown preview.
 */
export function NoteEditor({
  initialTitle = '',
  initialContent = '',
  onSave,
  onCancel,
  onDraftChange,
  isLoading = false,
  autoSaveDelay = 2000,
}: NoteEditorProps) {
  const [title, setTitle] = useState(initialTitle)
  const [content, setContent] = useState(initialContent)
  const [isDirty, setIsDirty] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showSyntaxHelp, setShowSyntaxHelp] = useState(false)

  // Sync with initialTitle/initialContent when they change (e.g., draft restore)
  useEffect(() => {
    setTitle(initialTitle)
    setContent(initialContent)
  }, [initialTitle, initialContent])

  // Track changes
  useEffect(() => {
    if (title !== initialTitle || content !== initialContent) {
      setIsDirty(true)
    }
  }, [title, content, initialTitle, initialContent])

  // Notify parent of draft changes (T063)
  useEffect(() => {
    if (onDraftChange && isDirty) {
      onDraftChange(title, content)
    }
  }, [title, content, isDirty, onDraftChange])

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      setError('Title is required')
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      await onSave(title.trim(), content)
      setIsDirty(false)
      setLastSaved(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setIsSaving(false)
    }
  }, [title, content, onSave])

  // Auto-save with debounce
  useEffect(() => {
    if (!isDirty || !title.trim()) return

    const timer = setTimeout(async () => {
      await handleSave()
    }, autoSaveDelay)

    return () => clearTimeout(timer)
  }, [title, content, isDirty, autoSaveDelay, handleSave])

  // Keyboard shortcut: Ctrl/Cmd + S to save
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSave()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleSave])

  return (
    <div className="flex flex-col h-full bg-zinc-900">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title..."
          className="flex-1 bg-transparent text-xl font-semibold text-zinc-100 placeholder-zinc-500 focus:outline-none"
          disabled={isLoading}
        />
        <div className="flex items-center gap-4">
          {/* Syntax help button */}
          <button
            onClick={() => setShowSyntaxHelp(true)}
            className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
            title="Markdown syntax help"
            aria-label="Show markdown syntax help"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>

          {/* Status indicator */}
          <span className="text-sm text-zinc-500">
            {isSaving ? (
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
                Saving...
              </span>
            ) : isDirty ? (
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 bg-amber-400 rounded-full" />
                Unsaved
              </span>
            ) : lastSaved ? (
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-400 rounded-full" />
                Saved
              </span>
            ) : null}
          </span>

          {onCancel && (
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-100 transition-colors"
              disabled={isLoading}
            >
              Cancel
            </button>
          )}

          <button
            onClick={handleSave}
            disabled={isLoading || isSaving || !title.trim()}
            className="px-4 py-2 text-sm font-medium text-zinc-900 bg-emerald-400 rounded-lg hover:bg-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="px-6 py-3 bg-red-500/10 border-b border-red-500/20">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Editor and Preview */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor pane */}
        <div className="flex-1 flex flex-col border-r border-zinc-800">
          <div className="px-6 py-2 border-b border-zinc-800">
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Markdown
            </span>
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Start writing your note in Markdown..."
            className="flex-1 p-6 bg-transparent text-zinc-100 placeholder-zinc-600 font-mono text-sm leading-relaxed resize-none focus:outline-none"
            disabled={isLoading}
          />
        </div>

        {/* Preview pane */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-6 py-2 border-b border-zinc-800">
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Preview
            </span>
          </div>
          <div className="flex-1 p-6 overflow-auto">
            <article className="prose prose-invert prose-zinc max-w-none prose-headings:text-zinc-100 prose-p:text-zinc-300 prose-a:text-emerald-400 prose-strong:text-zinc-100 prose-code:text-emerald-300 prose-code:bg-zinc-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-pre:bg-zinc-800 prose-pre:border prose-pre:border-zinc-700">
              {content ? (
                <Markdown>{content}</Markdown>
              ) : (
                <p className="text-zinc-500 italic">
                  Your preview will appear here...
                </p>
              )}
            </article>
          </div>
        </div>
      </div>

      {/* Syntax Help Panel */}
      <SyntaxHelp isOpen={showSyntaxHelp} onClose={() => setShowSyntaxHelp(false)} />
    </div>
  )
}

export default NoteEditor
