/**
 * Dashboard page - Notes list view.
 */

import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { NotesList } from '../components/NotesList'

export function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleCreateNew = () => {
    navigate('/notes/new')
  }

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
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-zinc-100">Your Notes</h1>
        </div>

        <NotesList onCreateNew={handleCreateNew} />
      </main>
    </div>
  )
}
