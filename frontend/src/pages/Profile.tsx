/**
 * Profile page with account management.
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { api, ApiError } from '../services/api'
import { LoadingSpinner } from '../components/LoadingSpinner'

export function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const handleDeleteAccount = async () => {
    setIsDeleting(true)
    setDeleteError(null)

    try {
      await api.delete('/users/me')
      await logout()
      navigate('/', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setDeleteError(err.detail)
      } else {
        setDeleteError('Failed to delete account')
      }
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
          <Link
            to="/dashboard"
            className="text-zinc-400 hover:text-zinc-100 flex items-center gap-2 transition-colors"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            <span className="text-sm">Back to Notes</span>
          </Link>
          <span className="text-lg font-semibold text-zinc-100">Profile</span>
          <div className="w-24" /> {/* Spacer for centering */}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-2xl px-6 py-8">
        {/* Profile Info */}
        <div className="p-6 bg-zinc-900/50 rounded-xl border border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-100 mb-6">Account Information</h2>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-zinc-500">Display Name</label>
              <p className="mt-1 text-zinc-100">{user?.display_name}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-500">Email</label>
              <p className="mt-1 text-zinc-100">{user?.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-500">Sign-in Method</label>
              <p className="mt-1 text-zinc-100 capitalize">{user?.auth_provider}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-500">Member Since</label>
              <p className="mt-1 text-zinc-100">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 bg-zinc-900/50 rounded-xl border border-zinc-800 mt-6">
          <h2 className="text-lg font-semibold text-zinc-100 mb-4">Actions</h2>
          <button
            onClick={logout}
            className="px-4 py-2 text-sm font-medium text-zinc-100 bg-zinc-800 rounded-lg hover:bg-zinc-700 border border-zinc-700 transition-colors"
          >
            Sign Out
          </button>
        </div>

        {/* Danger Zone - Account Deletion */}
        <div className="p-6 bg-zinc-900/50 rounded-xl border border-red-900/50 mt-6">
          <h2 className="text-lg font-semibold text-red-400 mb-4">Danger Zone</h2>
          <p className="text-zinc-400 mb-4">
            Deleting your account will permanently remove all your notes and data. This action
            cannot be undone.
          </p>

          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 text-sm font-medium text-red-400 bg-red-500/10 rounded-lg hover:bg-red-500/20 border border-red-500/30 transition-colors"
            >
              Delete Account
            </button>
          ) : (
            <div className="space-y-4">
              {deleteError && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
                  {deleteError}
                </div>
              )}
              <p className="text-sm text-red-400 font-medium">
                Are you sure? This will permanently delete your account and all notes.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isDeleting ? <LoadingSpinner size="sm" /> : null}
                  {isDeleting ? 'Deleting...' : 'Yes, Delete My Account'}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                  className="px-4 py-2 text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
