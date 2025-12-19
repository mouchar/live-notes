/**
 * Error notification component for network errors with retry (T087).
 * Toast-style notification that appears at the bottom of the screen.
 */

import { useState, useEffect, useCallback } from 'react'

interface ErrorNotificationProps {
  message: string
  onRetry?: () => void
  onDismiss?: () => void
  autoHideDuration?: number // ms, 0 to disable auto-hide
}

/**
 * Toast notification for displaying errors with optional retry button.
 */
export function ErrorNotification({
  message,
  onRetry,
  onDismiss,
  autoHideDuration = 0,
}: ErrorNotificationProps) {
  const [isVisible, setIsVisible] = useState(true)
  const [isExiting, setIsExiting] = useState(false)

  const handleDismiss = useCallback(() => {
    setIsExiting(true)
    setTimeout(() => {
      setIsVisible(false)
      onDismiss?.()
    }, 200) // Match animation duration
  }, [onDismiss])

  const handleRetry = useCallback(() => {
    handleDismiss()
    onRetry?.()
  }, [handleDismiss, onRetry])

  // Auto-hide after duration
  useEffect(() => {
    if (autoHideDuration > 0) {
      const timer = setTimeout(handleDismiss, autoHideDuration)
      return () => clearTimeout(timer)
    }
  }, [autoHideDuration, handleDismiss])

  if (!isVisible) return null

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-200 ${
        isExiting ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
      }`}
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl">
        {/* Error icon */}
        <div className="flex-shrink-0">
          <svg
            className="w-5 h-5 text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        {/* Message */}
        <p className="text-sm text-zinc-200">{message}</p>

        {/* Actions */}
        <div className="flex items-center gap-2 ml-2">
          {onRetry && (
            <button
              onClick={handleRetry}
              className="px-3 py-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              Retry
            </button>
          )}
          <button
            onClick={handleDismiss}
            className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors"
            aria-label="Dismiss"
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
      </div>
    </div>
  )
}

/**
 * Hook to manage error notifications.
 */
export function useErrorNotification() {
  const [error, setError] = useState<{
    message: string
    retryFn?: () => void
  } | null>(null)

  const showError = useCallback((message: string, retryFn?: () => void) => {
    setError({ message, retryFn })
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const ErrorNotificationComponent = error ? (
    <ErrorNotification
      message={error.message}
      onRetry={error.retryFn}
      onDismiss={clearError}
    />
  ) : null

  return {
    showError,
    clearError,
    ErrorNotificationComponent,
  }
}

export default ErrorNotification
