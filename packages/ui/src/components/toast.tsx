import * as React from 'react'
import { cn } from '../lib/utils'

type ToastVariant = 'default' | 'destructive' | 'success'

interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: ToastVariant
  title?: string
  description?: string
  onClose?: () => void
}

const variantMap: Record<ToastVariant, string> = {
  default: 'bg-card border-border text-foreground',
  destructive: 'bg-destructive border-destructive text-destructive-foreground',
  success: 'bg-teal-900 border-teal-700 text-teal-50',
}

function Toast({
  className,
  variant = 'default',
  title,
  description,
  onClose,
  ...props
}: ToastProps) {
  return (
    <div
      role="alert"
      className={cn(
        'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border p-4 shadow-lg',
        variantMap[variant],
        className,
      )}
      {...props}
    >
      <div className="flex-1 space-y-1">
        {title && <p className="text-sm font-semibold">{title}</p>}
        {description && <p className="text-sm opacity-90">{description}</p>}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="focus:ring-ring shrink-0 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2"
          aria-label="Close"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}

export { Toast }
export type { ToastVariant }
