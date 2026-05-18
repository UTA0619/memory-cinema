/* eslint-disable */
import ffmpeg from 'fluent-ffmpeg'
import { promises as fs } from 'fs'
import * as path from 'path'
import * as os from 'os'

export interface PreviewScene {
  sceneIndex: number
  imageUrl: string
}

export interface PreviewOptions {
  scenes: PreviewScene[]
  outputKey: string
  /** Duration of the preview clip in seconds (default: 10) */
  previewDurationSeconds?: number
  width?: number
  height?: number
}

export interface PreviewResult {
  /** Local path to the 10s preview MP4 */
  previewPath: string
  /** Local path to the thumbnail JPEG */
  thumbnailPath: string
  durationSeconds: number
  fileSizeBytes: number
}

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

async function downloadImage(url: string, destPath: string): Promise<void> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to download image ${url}: ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  await fs.writeFile(destPath, buf)
}

function runFFmpeg(cmd: ffmpeg.FfmpegCommand): Promise<void> {
  return new Promise((resolve, reject) => {
    cmd.on('end', resolve).on('error', reject).run()
  })
}

// ------------------------------------------------------------------
// Thumbnail extraction
// ------------------------------------------------------------------

async function extractThumbnail(
  imagePath: string,
  thumbnailPath: string,
  width: number,
  height: number,
): Promise<void> {
  await runFFmpeg(
    ffmpeg(imagePath)
      .videoFilter(
        `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2`,
      )
      .frames(1)
      .output(thumbnailPath)
      .outputOptions(['-q:v 3']),
  )
}

// ------------------------------------------------------------------
// Ken Burns clip for preview (simplified — no audio)
// ------------------------------------------------------------------

async function renderPreviewClip(
  imagePath: string,
  clipPath: string,
  durationSeconds: number,
  sceneIndex: number,
  width: number,
  height: number,
): Promise<void> {
  const totalFrames = Math.ceil(durationSeconds * 24)
  // Alternate zoom direction per scene
  const zoomFactor = sceneIndex % 2 === 0 ? `1.0+0.0005*on` : `1.06-0.0005*on`
  const zoompan = [
    `zoompan=z='${zoomFactor}':`,
    `x='iw/2-(iw/zoom/2)':`,
    `y='ih/2-(ih/zoom/2)':`,
    `d=${totalFrames}:fps=24:s=${width}x${height}`,
  ].join('')

  await runFFmpeg(
    ffmpeg(imagePath)
      .inputOptions(['-loop 1'])
      .videoFilter(zoompan)
      .outputOptions([
        '-t',
        String(durationSeconds),
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-pix_fmt',
        'yuv420p',
        '-an',
      ])
      .output(clipPath),
  )
}

// ------------------------------------------------------------------
// Concat preview clips into a single 10s MP4
// ------------------------------------------------------------------

async function concatPreviewClips(clipPaths: string[], outputPath: string): Promise<void> {
  const listFile = outputPath + '.txt'
  const content = clipPaths.map((p) => `file '${p}'`).join('\n')
  await fs.writeFile(listFile, content)
  try {
    await runFFmpeg(
      ffmpeg()
        .input(listFile)
        .inputOptions(['-f', 'concat', '-safe', '0'])
        .outputOptions(['-c', 'copy'])
        .output(outputPath),
    )
  } finally {
    await fs.unlink(listFile).catch(() => undefined)
  }
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

/**
 * Generates a 10-second silent preview clip and a thumbnail JPEG
 * from the first N scenes of a memory.
 *
 * Called before committing to a full render so the user can confirm
 * the cinematic look without waiting for audio synthesis.
 */
export async function renderPreview(options: PreviewOptions): Promise<PreviewResult> {
  const { scenes, outputKey, previewDurationSeconds = 10, width = 1920, height = 1080 } = options

  if (scenes.length === 0) throw new Error('renderPreview: scenes array is empty')

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `mc-preview-${outputKey}-`))
  const clipPaths: string[] = []
  const imgPaths: string[] = []

  try {
    // Distribute preview duration across available scenes (min 1s per scene)
    const sceneCount = Math.min(scenes.length, previewDurationSeconds)
    const perSceneDuration = previewDurationSeconds / sceneCount
    const selectedScenes = scenes.slice(0, sceneCount)

    // Download images in parallel
    await Promise.all(
      selectedScenes.map(async (scene, i) => {
        const imgPath = path.join(tmpDir, `img${i}.jpg`)
        imgPaths.push(imgPath)
        await downloadImage(scene.imageUrl, imgPath)
      }),
    )

    // Extract thumbnail from the first scene
    const thumbnailPath = path.join(tmpDir, `thumbnail.jpg`)
    await extractThumbnail(
      imgPaths[0],
      thumbnailPath,
      Math.round(width * 0.5),
      Math.round(height * 0.5),
    )

    // Render a Ken Burns clip per scene
    await Promise.all(
      selectedScenes.map(async (scene, i) => {
        const clipPath = path.join(tmpDir, `clip${i}.mp4`)
        clipPaths.push(clipPath)
        await renderPreviewClip(
          imgPaths[i],
          clipPath,
          perSceneDuration,
          scene.sceneIndex,
          width,
          height,
        )
      }),
    )

    // Concatenate clips
    const previewPath = path.join(tmpDir, `preview.mp4`)
    if (clipPaths.length === 1) {
      await fs.copyFile(clipPaths[0], previewPath)
    } else {
      await concatPreviewClips(clipPaths, previewPath)
    }

    const stat = await fs.stat(previewPath)

    return {
      previewPath,
      thumbnailPath,
      durationSeconds: previewDurationSeconds,
      fileSizeBytes: stat.size,
    }
  } catch (err) {
    // Clean up temp dir on error
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => undefined)
    throw err
  }
  // Note: tmpDir is NOT cleaned up on success — caller owns the files and must clean up
}
