/* eslint-disable */
/**
 * EmptyState component
 *
 * Renders context-appropriate empty states for memories, renders, and the timeline.
 * Each variant provides a clear description and a call-to-action.
 */

import React from 'react'
import Link from 'next/link'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type EmptyStateVariant = 'memories' | 'renders' | 'timeline'

interface EmptyStateProps {
  variant: EmptyStateVariant
  /** Override the default CTA label */
  ctaLabel?: string
  /** Override the default CTA href */
  ctaHref?: string
  /** Optional custom description */
  description?: string
  /** Optional className for the outer wrapper */
  className?: string
}

// ---------------------------------------------------------------------------
// Variant config
// ---------------------------------------------------------------------------

interface VariantConfig {
  icon: string
  title: string
  description: string
  ctaLabel: string
  ctaHref: string
}

const VARIANTS: Record<EmptyStateVariant, VariantConfig> = {
  memories: {
    icon: '📸',
    title: 'No memories yet',
    description:
      'Start building your collection by uploading a photo or video. Your first memory is waiting to be discovered.',
    ctaLabel: 'Add your first memory',
    ctaHref: '/memories/new',
  },
  renders: {
    icon: '🎬',
    title: 'No renders yet',
    description:
      'Your cinematic renders will appear here once you create a memory and start a render. It only takes a moment.',
    ctaLabel: 'Create a render',
    ctaHref: '/memories',
  },
  timeline: {
    icon: '🕰️',
    title: 'Your timeline is empty',
    description:
      "As you add memories, they'll appear here in a beautiful emotional timeline. Add a memory to get started.",
    ctaLabel: 'Add a memory',
    ctaHref: '/memories/new',
  },
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function EmptyState({
  variant,
  ctaLabel,
  ctaHref,
  description,
  className = '',
}: EmptyStateProps) {
  const config = VARIANTS[variant]

  const label = ctaLabel ?? config.ctaLabel
  const href = ctaHref ?? config.ctaHref
  const desc = description ?? config.description

  return (
    <div
      role="region"
      aria-label={config.title}
      className={`flex flex-col items-center justify-center px-6 py-16 text-center ${className}`}
    >
      {/* Illustration */}
      <div
        className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-white/5 text-5xl"
        aria-hidden="true"
      >
        {config.icon}
      </div>

      {/* Heading */}
      <h2 className="mb-3 text-xl font-semibold text-white">{config.title}</h2>

      {/* Description */}
      <p className="mb-8 max-w-xs text-sm leading-relaxed text-white/50">{desc}</p>

      {/* CTA */}
      <Link
        href={href}
        className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-90"
      >
        {label}
      </Link>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Convenience named exports for each variant
// ---------------------------------------------------------------------------

export function MemoriesEmptyState(props: Omit<EmptyStateProps, 'variant'>) {
  return <EmptyState variant="memories" {...props} />
}

export function RendersEmptyState(props: Omit<EmptyStateProps, 'variant'>) {
  return <EmptyState variant="renders" {...props} />
}

export function TimelineEmptyState(props: Omit<EmptyStateProps, 'variant'>) {
  return <EmptyState variant="timeline" {...props} />
}
