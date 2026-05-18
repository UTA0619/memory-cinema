/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access */
'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

type UploadState = 'idle' | 'uploading' | 'processing' | 'done' | 'error'

export default function FirstMemoryPage() {
  const [uploadState, setUploadState] = useState<UploadState>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Show preview for images
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file)
      setPreview(url)
    }
  }

  async function handleUpload() {
    const file = fileRef.current?.files?.[0]
    if (!file) return

    setUploadState('uploading')
    setErrorMessage(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('title', 'My first memory')

      const res = await fetch('/api/memories', { method: 'POST', body: formData })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error ?? 'Upload failed')
      }

      const { memoryId } = await res.json()

      setUploadState('processing')

      // Kick off a render job for the first memory
      await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memoryId }),
      })

      setUploadState('done')

      setTimeout(() => router.push('/memories'), 1500)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong.')
      setUploadState('error')
    }
  }

  function handleSkip() {
    router.push('/memories')
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-white">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-3xl font-bold">Add your first memory</h1>
        <p className="mb-8 text-white/60">
          Pick a photo or video you love. We'll transform it into something cinematic.
        </p>

        {/* Upload area */}
        <label
          htmlFor="memory-upload"
          className="relative flex h-48 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/20 bg-white/5 transition-colors hover:border-white/40 hover:bg-white/10"
        >
          {preview ? (
            <img // eslint-disable-line
              src={preview}
              alt="Memory preview"
              className="h-full w-full rounded-2xl object-cover"
            />
          ) : (
            <>
              <span className="mb-2 text-4xl" aria-hidden="true">
                📸
              </span>
              <span className="text-sm text-white/50">Tap to choose a photo or video</span>
            </>
          )}
          <input
            id="memory-upload"
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            className="sr-only"
            onChange={handleFileChange}
            aria-label="Choose a photo or video for your first memory"
          />
        </label>

        {/* Status message */}
        {uploadState === 'uploading' && (
          <p className="mt-4 text-center text-sm text-white/60" role="status" aria-live="polite">
            Uploading your memory…
          </p>
        )}
        {uploadState === 'processing' && (
          <p className="mt-4 text-center text-sm text-white/60" role="status" aria-live="polite">
            Creating your first render… This may take a moment.
          </p>
        )}
        {uploadState === 'done' && (
          <p
            className="mt-4 text-center text-sm text-green-400"
            role="status"
            aria-live="assertive"
          >
            Memory created! Taking you to your collection…
          </p>
        )}
        {uploadState === 'error' && errorMessage && (
          <p className="mt-4 text-center text-sm text-red-400" role="alert">
            {errorMessage}
          </p>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3">
          <button
            onClick={handleUpload}
            disabled={
              !fileRef.current?.files?.length ||
              uploadState === 'uploading' ||
              uploadState === 'processing'
            }
            className="w-full rounded-2xl bg-white py-4 text-base font-semibold text-black transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {uploadState === 'uploading' || uploadState === 'processing'
              ? 'Working on it…'
              : 'Create my first memory'}
          </button>

          <button
            onClick={handleSkip}
            className="w-full rounded-2xl py-4 text-base text-white/50 transition-colors hover:text-white/80"
          >
            I'll do this later
          </button>
        </div>
      </div>
    </main>
  )
}
