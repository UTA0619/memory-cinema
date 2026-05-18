/* eslint-disable */
/**
 * Social media aspect ratio export profiles.
 *
 * Each profile defines the canvas dimensions, FFmpeg padding/crop filter,
 * and the platform targets it's optimised for.
 *
 * The source footage is always rendered at 1920×1080 (16:9). These profiles
 * reframe the output — they don't re-render the Ken Burns clips, so
 * generating additional exports is fast (one FFmpeg pass per profile).
 */

export type AspectRatio = '16:9' | '9:16' | '1:1'

export interface AspectRatioProfile {
  ratio: AspectRatio
  width: number
  height: number
  /** FFmpeg vf filter to reframe 1920×1080 source to target dimensions */
  reframeFilter: string
  /** Social platforms that prefer this ratio */
  platforms: string[]
  /** Recommended max bitrate kbps */
  bitrateKbps: number
}

export const ASPECT_RATIO_PROFILES: Record<AspectRatio, AspectRatioProfile> = {
  '16:9': {
    ratio: '16:9',
    width: 1920,
    height: 1080,
    // No reframe needed — source is already 16:9
    reframeFilter: 'scale=1920:1080',
    platforms: ['YouTube', 'Facebook', 'Twitter/X', 'LinkedIn'],
    bitrateKbps: 8000,
  },
  '9:16': {
    ratio: '9:16',
    width: 1080,
    height: 1920,
    // Crop centre square, then pad top/bottom with blurred background
    reframeFilter: [
      // Step 1: split into main and blurred background
      'split=2[main][bg]',
      // Step 2: blur + scale background to fill 1080×1920
      '[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=30[blurred]',
      // Step 3: scale main content to fit 1080 width
      '[main]scale=1080:-2[scaled]',
      // Step 4: overlay main centred on blurred background
      '[blurred][scaled]overlay=(W-w)/2:(H-h)/2',
    ].join(';'),
    platforms: ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'Snapchat'],
    bitrateKbps: 6000,
  },
  '1:1': {
    ratio: '1:1',
    width: 1080,
    height: 1080,
    // Centre-crop 1920×1080 to 1080×1080
    reframeFilter: 'crop=1080:1080:(iw-1080)/2:(ih-1080)/2',
    platforms: ['Instagram Feed', 'Facebook Feed'],
    bitrateKbps: 6000,
  },
}

// ------------------------------------------------------------------
// FFmpeg reframe utility
// ------------------------------------------------------------------

import ffmpeg from 'fluent-ffmpeg'

function runFFmpeg(cmd: ffmpeg.FfmpegCommand): Promise<void> {
  return new Promise((resolve, reject) => {
    cmd.on('end', resolve).on('error', reject).run()
  })
}

export interface ReframeOptions {
  /** Path to the 1920×1080 source MP4 */
  sourcePath: string
  /** Target aspect ratio */
  ratio: AspectRatio
  /** Output file path */
  outputPath: string
}

export interface ReframeResult {
  outputPath: string
  ratio: AspectRatio
  width: number
  height: number
  fileSizeBytes: number
}

/**
 * Reframes a 1920×1080 render to the requested social media aspect ratio.
 *
 * For 9:16 (TikTok/Reels) the source content is scaled to fill the width
 * with a blurred background filling the remaining vertical space —
 * identical to how native apps handle landscape content.
 */
export async function reframeForSocialMedia(options: ReframeOptions): Promise<ReframeResult> {
  const { sourcePath, ratio, outputPath } = options
  const profile = ASPECT_RATIO_PROFILES[ratio]

  const cmd = ffmpeg(sourcePath)
    .videoFilter(profile.reframeFilter)
    .size(`${profile.width}x${profile.height}`)
    .outputOptions([
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-b:v',
      `${profile.bitrateKbps}k`,
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      '-pix_fmt',
      'yuv420p',
    ])
    .output(outputPath)

  await runFFmpeg(cmd)

  const { promises: fs } = await import('fs')
  const stat = await fs.stat(outputPath)

  return {
    outputPath,
    ratio,
    width: profile.width,
    height: profile.height,
    fileSizeBytes: stat.size,
  }
}

/**
 * Generates all three aspect ratio exports from a single source render.
 * Runs in parallel for speed.
 */
export async function reframeAllFormats(
  sourcePath: string,
  outputDir: string,
  baseKey: string,
): Promise<ReframeResult[]> {
  const ratios: AspectRatio[] = ['16:9', '9:16', '1:1']
  const ratioSuffix: Record<AspectRatio, string> = {
    '16:9': '16x9',
    '9:16': '9x16',
    '1:1': '1x1',
  }

  return Promise.all(
    ratios.map((ratio) =>
      reframeForSocialMedia({
        sourcePath,
        ratio,
        outputPath: `${outputDir}/${baseKey}_${ratioSuffix[ratio]}.mp4`,
      }),
    ),
  )
}
