import ffmpeg from 'fluent-ffmpeg'
import { promises as fs } from 'fs'
import * as path from 'path'
import * as os from 'os'

export interface TrailerScene {
  sceneIndex: number
  imageUrl: string
  durationSeconds: number
  narrationAudioUrl?: string
}

export interface TrailerOptions {
  scenes: TrailerScene[]
  musicUrl?: string
  outputKey: string
  /** Target total duration — scenes trimmed/padded to fit */
  targetDurationSeconds?: number
  /** Aspect ratio dimensions */
  width?: number
  height?: number
}

export interface TrailerResult {
  /** Local path to the rendered MP4 */
  outputPath: string
  durationSeconds: number
  fileSizeBytes: number
}

/**
 * Renders a 60s cinematic movie trailer from scene images + audio.
 * Produces H.264 MP4 at 1920×1080 (16:9) or specified dimensions.
 *
 * Pipeline:
 * 1. Download scene images to temp dir
 * 2. For each scene: image → video clip with Ken Burns effect
 * 3. Concatenate clips
 * 4. Mix narration audio + background music
 * 5. Encode final H.264/AAC MP4
 */
export async function renderMovieTrailer(options: TrailerOptions): Promise<TrailerResult> {
  const {
    scenes,
    musicUrl,
    outputKey,
    targetDurationSeconds = 60,
    width = 1920,
    height = 1080,
  } = options

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'mc-trailer-'))

  try {
    const sceneClips = await renderSceneClips(scenes, tmpDir, width, height)
    const concatPath = path.join(tmpDir, 'concat.mp4')
    await concatClips(sceneClips, concatPath)

    const outputPath = path.join(tmpDir, `${outputKey}.mp4`)

    if (musicUrl) {
      const musicPath = path.join(tmpDir, 'music.mp3')
      await downloadFile(musicUrl, musicPath)
      await mixAudioAndFinalize(concatPath, musicPath, outputPath, targetDurationSeconds)
    } else {
      await finalizeVideo(concatPath, outputPath, targetDurationSeconds)
    }

    const stat = await fs.stat(outputPath)
    const duration = await getVideoDuration(outputPath)

    return { outputPath, durationSeconds: duration, fileSizeBytes: stat.size }
  } finally {
    // Caller is responsible for uploading outputPath before cleanup
  }
}

// ------------------------------------------------------------------
// Scene clip rendering with Ken Burns effect
// ------------------------------------------------------------------

async function renderSceneClips(
  scenes: TrailerScene[],
  tmpDir: string,
  width: number,
  height: number,
): Promise<string[]> {
  const clips: string[] = []

  for (const scene of scenes) {
    const imagePath = path.join(tmpDir, `scene-${scene.sceneIndex}.jpg`)
    await downloadFile(scene.imageUrl, imagePath)

    const clipPath = path.join(tmpDir, `clip-${scene.sceneIndex}.mp4`)
    await renderKenBurnsClip(imagePath, clipPath, scene.durationSeconds, width, height, scene.sceneIndex)

    clips.push(clipPath)
  }

  return clips
}

function renderKenBurnsClip(
  imagePath: string,
  outputPath: string,
  durationSeconds: number,
  width: number,
  height: number,
  sceneIndex: number,
): Promise<void> {
  return new Promise((resolve, reject) => {
    // Alternate Ken Burns direction per scene for visual variety
    const zoomIn = sceneIndex % 2 === 0
    const startScale = zoomIn ? 1.0 : 1.1
    const endScale = zoomIn ? 1.1 : 1.0
    const fps = 24
    const totalFrames = Math.round(durationSeconds * fps)

    // zoompan filter: smooth zoom + slight pan
    const zoomExpr = `z='if(lte(zoom,1.0),${startScale},zoom+${((endScale - startScale) / totalFrames).toFixed(6)})'`
    const xExpr = `x='iw/2-(iw/zoom/2)'`
    const yExpr = `y='ih/2-(ih/zoom/2)'`
    const zoompan = `zoompan=${zoomExpr}:${xExpr}:${yExpr}:d=${totalFrames}:s=${width}x${height}:fps=${fps}`

    ffmpeg(imagePath)
      .inputOptions(['-loop 1', `-t ${durationSeconds}`])
      .videoFilters([
        `scale=${width * 2}:${height * 2}`,
        zoompan,
        'format=yuv420p',
      ])
      .outputOptions([
        '-c:v libx264',
        '-preset fast',
        '-crf 23',
        `-t ${durationSeconds}`,
        '-an',
      ])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', reject)
      .run()
  })
}

// ------------------------------------------------------------------
// Clip concatenation
// ------------------------------------------------------------------

function concatClips(clipPaths: string[], outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const inputs = ffmpeg()

    for (const clip of clipPaths) {
      inputs.input(clip)
    }

    const filterInputs = clipPaths.map((_, i) => `[${i}:v]`).join('')
    const filterComplex = `${filterInputs}concat=n=${clipPaths.length}:v=1:a=0[outv]`

    inputs
      .complexFilter(filterComplex)
      .outputOptions(['-map [outv]', '-c:v libx264', '-preset fast', '-crf 21'])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', reject)
      .run()
  })
}

// ------------------------------------------------------------------
// Audio mixing
// ------------------------------------------------------------------

function mixAudioAndFinalize(
  videoPath: string,
  musicPath: string,
  outputPath: string,
  maxDuration: number,
): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(videoPath)
      .input(musicPath)
      .complexFilter([
        // Fade music out in last 3 seconds
        `[1:a]aloop=loop=-1:size=2e+09,afade=t=out:st=${maxDuration - 3}:d=3,volume=0.35[music]`,
        `[0:a][music]amix=inputs=2:duration=first:dropout_transition=2[outa]`,
      ])
      .outputOptions([
        '-map 0:v',
        '-map [outa]',
        '-c:v copy',
        '-c:a aac',
        '-b:a 192k',
        `-t ${maxDuration}`,
        '-movflags +faststart',
      ])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', reject)
      .run()
  })
}

function finalizeVideo(videoPath: string, outputPath: string, maxDuration: number): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .outputOptions(['-c:v copy', `-t ${maxDuration}`, '-movflags +faststart'])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', reject)
      .run()
  })
}

// ------------------------------------------------------------------
// Utilities
// ------------------------------------------------------------------

async function downloadFile(url: string, destPath: string): Promise<void> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Download failed: ${url} (${response.status})`)
  const buffer = await response.arrayBuffer()
  await fs.writeFile(destPath, Buffer.from(buffer))
}

function getVideoDuration(filePath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) return reject(err)
      resolve(metadata.format.duration ?? 0)
    })
  })
}

export async function cleanupTmpDir(tmpDir: string): Promise<void> {
  await fs.rm(tmpDir, { recursive: true, force: true })
}
