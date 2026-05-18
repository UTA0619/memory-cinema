/* eslint-disable */
/**
 * TikTok vertical format render configuration.
 * Issue #120 – TikTok Vertical Format
 */

export interface TikTokRenderConfig {
  width: number
  height: number
  aspectRatio: '9:16'
  frameRate: number
  videoBitrate: string
  audioBitrate: string
  maxDurationSeconds: number
  ffmpegScaleFilter: string
  outputFormat: 'mp4'
}

/**
 * Standard TikTok 9:16 vertical render configuration.
 * Optimized for TikTok feed (1080x1920) with H.264/AAC encoding.
 */
export const TIKTOK_FORMAT: TikTokRenderConfig = {
  width: 1080,
  height: 1920,
  aspectRatio: '9:16',
  frameRate: 30,
  videoBitrate: '8000k',
  audioBitrate: '192k',
  maxDurationSeconds: 60,
  ffmpegScaleFilter:
    'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black',
  outputFormat: 'mp4',
}

/**
 * Build the FFmpeg output arguments for a TikTok vertical render.
 *
 * @param config - Render config (defaults to TIKTOK_FORMAT)
 * @returns Array of FFmpeg argument strings for the output
 */
export function buildTikTokOutputArgs(config: TikTokRenderConfig = TIKTOK_FORMAT): string[] {
  return [
    '-vf',
    config.ffmpegScaleFilter,
    '-r',
    String(config.frameRate),
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-profile:v',
    'high',
    '-level',
    '4.0',
    '-b:v',
    config.videoBitrate,
    '-c:a',
    'aac',
    '-b:a',
    config.audioBitrate,
    '-movflags',
    '+faststart',
    '-f',
    config.outputFormat,
  ]
}

/**
 * Validate that input media dimensions are compatible with TikTok vertical rendering.
 * Returns true if the input is already close to 9:16; false if heavy reframing is needed.
 */
export function isNativeVertical(width: number, height: number): boolean {
  const ratio = height / width
  // Accept anything from 1.6 to 2.0 as "close enough" to 9:16 (1.778)
  return ratio >= 1.6 && ratio <= 2.0
}
