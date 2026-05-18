/**
 * Accessibility (a11y) helper utilities for MemoryCinema web app.
 *
 * These helpers make it easier to write accessible components by providing
 * reusable ARIA attribute generators and focus management utilities.
 */

// ---------------------------------------------------------------------------
// ARIA attribute helpers
// ---------------------------------------------------------------------------

/**
 * Generate aria-label for a media item based on its content type and title.
 */
export function mediaAriaLabel(
  type: 'memory' | 'render' | 'video' | 'image',
  title: string,
): string {
  const typeLabel =
    type === 'memory'
      ? 'Memory'
      : type === 'render'
        ? 'Cinematic render'
        : type === 'video'
          ? 'Video'
          : 'Image'
  return `${typeLabel}: ${title}`
}

/**
 * Generate ARIA live-region props for async status messages.
 */
export function liveRegionProps(politeness: 'polite' | 'assertive' = 'polite') {
  return {
    'aria-live': politeness,
    'aria-atomic': true,
    role: politeness === 'assertive' ? ('alert' as const) : ('status' as const),
  }
}

/**
 * Generate ARIA attributes for a loading spinner.
 */
export function spinnerProps(label = 'Loading…') {
  return {
    role: 'status' as const,
    'aria-label': label,
    'aria-busy': true,
  }
}

/**
 * Generate ARIA attributes for a dialog / modal.
 */
export function dialogProps(titleId: string, descriptionId?: string) {
  return {
    role: 'dialog' as const,
    'aria-modal': true,
    'aria-labelledby': titleId,
    ...(descriptionId ? { 'aria-describedby': descriptionId } : {}),
  }
}

/**
 * Generate ARIA attributes for a progress bar.
 */
export function progressBarProps(value: number, max = 100, label?: string) {
  return {
    role: 'progressbar' as const,
    'aria-valuenow': Math.round(value),
    'aria-valuemin': 0,
    'aria-valuemax': max,
    'aria-valuetext': `${Math.round((value / max) * 100)}%`,
    ...(label ? { 'aria-label': label } : {}),
  }
}

// ---------------------------------------------------------------------------
// Focus management
// ---------------------------------------------------------------------------

/**
 * Move focus to the first focusable element inside a container.
 * Safe to call in useEffect — no-ops if the container is not in the DOM.
 */
export function focusFirst(container: HTMLElement | null): void {
  if (!container) return
  const focusable = container.querySelector<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  )
  focusable?.focus()
}

/**
 * Trap focus within a container element (e.g. a modal).
 * Returns a cleanup function to remove the event listener.
 */
export function trapFocus(container: HTMLElement): () => void {
  const focusableSelectors =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

  const handler = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return
    const focusableElements = Array.from(
      container.querySelectorAll<HTMLElement>(focusableSelectors),
    )
    if (focusableElements.length === 0) return
    const first = focusableElements[0]
    const last = focusableElements[focusableElements.length - 1]
    if (event.shiftKey) {
      if (document.activeElement === first) {
        event.preventDefault()
        last.focus()
      }
    } else {
      if (document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  }

  container.addEventListener('keydown', handler)
  return () => container.removeEventListener('keydown', handler)
}

// ---------------------------------------------------------------------------
// Keyboard shortcut helpers
// ---------------------------------------------------------------------------

/**
 * Check whether a keyboard event matches a given key combo.
 *
 * @example
 * isKeyCombo(event, { key: 'Enter' })
 * isKeyCombo(event, { key: 'k', meta: true })
 */
export function isKeyCombo(
  event: KeyboardEvent,
  combo: { key: string; meta?: boolean; ctrl?: boolean; shift?: boolean; alt?: boolean },
): boolean {
  return (
    event.key === combo.key &&
    !!event.metaKey === !!combo.meta &&
    !!event.ctrlKey === !!combo.ctrl &&
    !!event.shiftKey === !!combo.shift &&
    !!event.altKey === !!combo.alt
  )
}

// ---------------------------------------------------------------------------
// Reduced motion
// ---------------------------------------------------------------------------

/**
 * Returns true if the user has requested reduced motion via OS settings.
 * Use this to conditionally disable animations.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Returns CSS class name(s) based on reduced-motion preference.
 * Provide `animated` class when motion is OK, `static` when reduced.
 */
export function motionClass(animated: string, staticClass: string): string {
  return prefersReducedMotion() ? staticClass : animated
}

// ---------------------------------------------------------------------------
// Screen-reader only text
// ---------------------------------------------------------------------------

/**
 * Tailwind CSS classes that visually hide text while keeping it accessible
 * to screen readers. Use as: `<span className={srOnly}>…</span>`
 */
export const srOnly =
  'absolute w-px h-px p-0 -m-px overflow-hidden whitespace-nowrap border-0 clip-[rect(0,0,0,0)]'
