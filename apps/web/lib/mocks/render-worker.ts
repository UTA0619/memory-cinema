// Mock render-worker for local development (no FFmpeg required)

export interface TrailerScene {
  sceneIndex: number
  imageUrl: string
  durationSeconds: number
  narrationAudioUrl?: string
}

export interface TrailerOptions {
  scenes: TrailerScene[]
  outputPath?: string
  musicUrl?: string
  style?: string
}

export interface RenderResult {
  outputPath: string
  durationSeconds: number
  fileSizeBytes: number
}

export async function renderMovieTrailer(options: TrailerOptions): Promise<RenderResult> {
  await new Promise((r) => setTimeout(r, 500))
  return {
    outputPath: '/mock/trailer.mp4',
    durationSeconds: 60,
    fileSizeBytes: 1024 * 1024 * 10,
  }
}

export async function renderPreview(options: TrailerOptions): Promise<RenderResult> {
  await new Promise((r) => setTimeout(r, 200))
  return {
    outputPath: '/mock/preview.mp4',
    durationSeconds: 10,
    fileSizeBytes: 1024 * 1024 * 2,
  }
}

export async function renderWithAspectRatio(
  inputPath: string,
  aspectRatio: '16:9' | '9:16' | '1:1',
): Promise<string> {
  return `/mock/output-${aspectRatio.replace(':', 'x')}.mp4`
}
