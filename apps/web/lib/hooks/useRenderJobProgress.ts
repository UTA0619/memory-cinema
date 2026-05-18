/* eslint-disable */
'use client'

import { useEffect, useState, useCallback } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import type { RenderJobProgress } from '@memory-cinema/ai-engine/render'

interface UseRenderJobProgressOptions {
  jobId: string | null
  onComplete?: (outputUrl: string) => void
  onError?: (message: string) => void
}

export function useRenderJobProgress({
  jobId,
  onComplete,
  onError,
}: UseRenderJobProgressOptions): RenderJobProgress | null {
  const [progress, setProgress] = useState<RenderJobProgress | null>(null)

  const handleUpdate = useCallback(
    (payload: { new: Record<string, unknown> }) => {
      const row = payload.new
      const updated: RenderJobProgress = {
        jobId: row['id'] as string,
        status: row['status'] as RenderJobProgress['status'],
        progress: row['progress'] as number,
        currentStep: row['current_step'] as string | undefined,
        errorMessage: row['error_message'] as string | undefined,
        outputUrl: row['output_url'] as string | undefined,
        previewUrl: row['preview_url'] as string | undefined,
        updatedAt: row['updated_at'] as string,
      }

      setProgress(updated)

      if (updated.status === 'completed' && updated.outputUrl) {
        onComplete?.(updated.outputUrl)
      } else if (updated.status === 'failed') {
        onError?.(updated.errorMessage ?? 'Render failed')
      }
    },
    [onComplete, onError],
  )

  useEffect(() => {
    if (!jobId) return

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    // Fetch initial state
    void supabase
      .from('render_jobs')
      .select(
        'id, status, progress, current_step, error_message, output_url, preview_url, updated_at',
      )
      .eq('id', jobId)
      .single()
      .then(({ data }) => {
        if (data) {
          setProgress({
            jobId: data.id,
            status: data.status as RenderJobProgress['status'],
            progress: data.progress,
            currentStep: data.current_step ?? undefined,
            errorMessage: data.error_message ?? undefined,
            outputUrl: data.output_url ?? undefined,
            previewUrl: data.preview_url ?? undefined,
            updatedAt: data.updated_at,
          })
        }
      })

    // Subscribe to Realtime updates
    const channel = supabase
      .channel(`render-job-${jobId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'render_jobs',
          filter: `id=eq.${jobId}`,
        },
        handleUpdate,
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [jobId, handleUpdate])

  return progress
}
