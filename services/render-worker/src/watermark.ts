/* eslint-disable */
/**
 * MemoryCinema watermark overlay helpers.
 * Issue #121 – MemoryCinema Watermark
 *
 * Provides FFmpeg drawtext and overlay filter builders for adding
 * the MemoryCinema brand watermark to rendered videos.
 */

export interface WatermarkOptions {
  /** Watermark position preset */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'bottom-center'
  /** Font size in pixels */
  fontSize?: number
  /** Font color in FFmpeg color format (e.g. 'white', '#FFFFFF') */
  fontColor?: string
  /** Background box color and alpha (e.g. 'black@0.4') */
  boxColor?: string
  /** Padding around text inside the box, in pixels */
  boxBorderW?: number
  /** Opacity of the overall drawtext filter (0.0–1.0) */
  alpha?: number
  /** Margin from edge in pixels */
  margin?: number
  /** Path to an image overlay file. If provided, uses overlay filter instead of drawtext. */
  imagePath?: string
}

const DEFAULTS: Required<Omit<WatermarkOptions, 'imagePath'>> = {
  position: 'bottom-right',
  fontSize: 28,
  fontColor: 'white',
  boxColor: 'black@0.4',
  boxBorderW: 8,
  alpha: 0.75,
  margin: 24,
}

/**
 * Build an FFmpeg drawtext filter string that renders the MemoryCinema text watermark.
 *
 * @example
 * // Usage in an FFmpeg command:
 * const filter = buildTextWatermarkFilter();
 * // '-vf', filter
 */
export function buildTextWatermarkFilter(opts: WatermarkOptions = {}): string {
  const o = { ...DEFAULTS, ...opts }
  const { x, y } = positionToXY(o.position, o.margin)

  return [
    `drawtext=text='MemoryCinema'`,
    `fontsize=${o.fontSize}`,
    `fontcolor=${o.fontColor}`,
    `box=1`,
    `boxcolor=${o.boxColor}`,
    `boxborderw=${o.boxBorderW}`,
    `x=${x}`,
    `y=${y}`,
    `alpha=${o.alpha}`,
  ].join(':')
}

/**
 * Build FFmpeg -vf arguments for image watermark overlay.
 * The watermark image is scaled to 15% of the video width and positioned per opts.
 *
 * @param imagePath - Path to the watermark PNG/SVG file
 */
export function buildImageWatermarkArgs(imagePath: string, opts: WatermarkOptions = {}): string[] {
  const o = { ...DEFAULTS, ...opts }
  const { x, y } = positionToXY(o.position, o.margin)

  // Scale watermark to 15% of main video width
  const overlayScale = `[1:v]scale=iw*0.15:-1[wm]`
  const overlayFilter = `[0:v][wm]overlay=${x}:${y}`
  const filterComplex = `${overlayScale};${overlayFilter}`

  return ['-i', imagePath, '-filter_complex', filterComplex]
}

/**
 * Build a complete set of FFmpeg arguments to apply the text watermark to a single input.
 *
 * @example
 * const args = buildWatermarkArgs();
 * // Use as: ffmpeg -i input.mp4 ...args output.mp4
 */
export function buildWatermarkArgs(opts: WatermarkOptions = {}): string[] {
  if (opts.imagePath) {
    return buildImageWatermarkArgs(opts.imagePath, opts)
  }
  return ['-vf', buildTextWatermarkFilter(opts)]
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function positionToXY(
  position: NonNullable<WatermarkOptions['position']>,
  margin: number,
): { x: string; y: string } {
  switch (position) {
    case 'bottom-right':
      return { x: `W-tw-${margin}`, y: `H-th-${margin}` }
    case 'bottom-left':
      return { x: String(margin), y: `H-th-${margin}` }
    case 'top-right':
      return { x: `W-tw-${margin}`, y: String(margin) }
    case 'top-left':
      return { x: String(margin), y: String(margin) }
    case 'bottom-center':
      return { x: '(W-tw)/2', y: `H-th-${margin}` }
  }
}
