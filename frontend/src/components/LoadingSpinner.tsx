/**
 * Loading spinner component (FR-025).
 */

interface LoadingSpinnerProps {
  /** Size of the spinner */
  size?: 'sm' | 'md' | 'lg'
  /** Optional label for accessibility */
  label?: string
}

const sizeClasses = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-2',
  lg: 'h-12 w-12 border-3',
}

/**
 * Animated loading spinner.
 */
export function LoadingSpinner({ size = 'md', label = 'Loading...' }: LoadingSpinnerProps) {
  return (
    <div className="flex items-center justify-center" role="status" aria-label={label}>
      <div
        className={`${sizeClasses[size]} animate-spin rounded-full border-accent-600 border-t-transparent`}
      />
      <span className="sr-only">{label}</span>
    </div>
  )
}

/**
 * Full-page loading overlay.
 */
export function LoadingOverlay({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-parchment-50/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <LoadingSpinner size="lg" label={label} />
        <p className="text-ink-600 font-medium">{label}</p>
      </div>
    </div>
  )
}
