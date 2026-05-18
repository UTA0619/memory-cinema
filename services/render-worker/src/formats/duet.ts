/* eslint-disable */
/**
 * TikTok Duet side-by-side video format configuration.
 * Issue #126 – TikTok Duet Format
 */

export interface DuetRenderConfig {
  /** Total output width (each side gets half) */
  width: number
  height: number
  aspectRatio: '9:16'
  frameRate: number
  videoBitrate: string
  audioBitrate: string
  /** Gap in pixels between the two video panels */
  gapPx: number
  outputFormat: 'mp4'
}

/**
 * Standard TikTok duet configuration: 1080×1920 split vertically into two 540×1920 panels.
 */
export const DUET_FORMAT: DuetRenderConfig = {
  width: 1080,
  height: 1920,
  aspectRatio: '9:16',
  frameRate: 30,
  videoBitrate: '10000k',
  audioBitrate: '192k',
  gapPx: 0,
  outputFormat: 'mp4',
}

/**
 * Build an FFmpeg filtergraph that places two input streams side by side in a 9:16 canvas.
 *
 * Input stream [0] = left panel (original / creator)
 * Input stream [1] = right panel (Memory Cinema render)
 *
 * @param config - Duet render config (defaults to DUET_FORMAT)
 * @returns FFmpeg -filter_complex string
 */
export function buildDuetFilterComplex(config: DuetRenderConfig = DUET_FORMAT): string {
  const panelWidth = Math.floor((config.width - config.gapPx) / 2)
  const panelHeight = config.height

  // Scale each input to exactly half the canvas width, maintain AR with black bars
  const scaleLeft = `[0:v]scale=${panelWidth}:${panelHeight}:force_original_aspect_ratio=decrease,pad=${panelWidth}:${panelHeight}:(ow-iw)/2:(oh-ih)/2:black[left]`
  const scaleRight = `[1:v]scale=${panelWidth}:${panelHeight}:force_original_aspect_ratio=decrease,pad=${panelWidth}:${panelHeight}:(ow-iw)/2:(oh-ih)/2:black[right]`

  // Stack horizontally
  const hstack = `[left][right]hstack=inputs=2[duet]`

  return `${scaleLeft};${scaleRight};${hstack}`
}

/**
 * Build the FFmpeg output arguments for a duet render.
 */
export function buildDuetOutputArgs(config: DuetRenderConfig = DUET_FORMAT): string[] {
  return [
    '-filter_complex',
    buildDuetFilterComplex(config),
    '-map',
    '[duet]',
    '-map',
    '0:a', // audio from original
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
