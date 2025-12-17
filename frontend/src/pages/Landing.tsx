/**
 * Landing page with authentication options.
 */

import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Navigate } from 'react-router-dom'

export function Landing() {
  const { isAuthenticated, isLoading } = useAuth()

  // Redirect authenticated users to dashboard
  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/20" />

      <div className="relative mx-auto max-w-6xl px-6 py-16">
        {/* Hero Section */}
        <header className="text-center pt-12">
          <h1 className="text-5xl font-bold text-zinc-100 sm:text-6xl lg:text-7xl tracking-tight">
            Live<span className="text-emerald-400">Notes</span>
          </h1>
          <p className="mt-6 text-xl text-zinc-400 sm:text-2xl max-w-2xl mx-auto">
            Beautiful Markdown notes with real-time preview
          </p>
        </header>

        {/* CTA Section */}
        <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            to="/register"
            className="px-8 py-3 text-lg font-medium text-zinc-900 bg-emerald-400 rounded-lg hover:bg-emerald-300 shadow-lg shadow-emerald-400/20 hover:shadow-emerald-300/30 transition-all"
          >
            Get Started Free
          </Link>
          <Link
            to="/login"
            className="px-8 py-3 text-lg font-medium text-zinc-100 bg-zinc-800 rounded-lg hover:bg-zinc-700 border border-zinc-700 transition-colors"
          >
            Sign In
          </Link>
        </div>

        {/* Features */}
        <div className="mt-24 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="p-6 bg-zinc-900/50 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-colors">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-zinc-100">Write in Markdown</h3>
            <p className="mt-2 text-zinc-400">
              Use familiar Markdown syntax to format your notes beautifully
            </p>
          </div>

          <div className="p-6 bg-zinc-900/50 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-colors">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-zinc-100">Live Preview</h3>
            <p className="mt-2 text-zinc-400">
              See your formatted notes instantly as you type
            </p>
          </div>

          <div className="p-6 bg-zinc-900/50 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-colors sm:col-span-2 lg:col-span-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-zinc-100">Secure & Private</h3>
            <p className="mt-2 text-zinc-400">
              Your notes are private and only accessible to you
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-24 text-center text-sm text-zinc-600">
          <p>&copy; {new Date().getFullYear()} Live Notes. Built with ❤️</p>
        </footer>
      </div>
    </div>
  )
}
