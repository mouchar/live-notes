/**
 * Dashboard page - Notes list view with search/filter (T078).
 */

import { useState, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { NotesList } from '../components/NotesList'

export function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const handleCreateNew = () => {
    navigate('/notes/new')
  }

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }, [])

  const handleClearSearch = useCallback(() => {
    setSearchQuery('')
  }, [])

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link
            to="/dashboard"
            className="text-xl font-bold text-zinc-100 tracking-tight"
          >
            Live<span className="text-emerald-400">Notes</span>
          </Link>
          <div className="flex items-center gap-4">
            <button
              onClick={handleCreateNew}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-900 bg-emerald-400 rounded-lg hover:bg-emerald-300 transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              New Note
            </button>
            <Link
              to="/profile"
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <span className="text-sm text-zinc-400 hidden sm:inline">
                {user?.display_name}
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-emerald-400 font-medium text-sm border border-zinc-700">
                {user?.display_name?.[0]?.toUpperCase() || '?'}
              </div>
            </Link>
            <button
              onClick={logout}
              className="px-3 py-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold text-zinc-100">Your Notes</h1>

          {/* Search Input (T078) */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-zinc-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search notes..."
              className="w-full sm:w-64 pl-10 pr-10 py-2 bg-zinc-800 text-zinc-100 placeholder-zinc-500 rounded-lg border border-zinc-700 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 focus:outline-none transition-colors text-sm"
              aria-label="Search notes"
            />
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-zinc-300"
                aria-label="Clear search"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        <NotesList onCreateNew={handleCreateNew} searchQuery={searchQuery} />
      </main>
    </div>
  )
}
