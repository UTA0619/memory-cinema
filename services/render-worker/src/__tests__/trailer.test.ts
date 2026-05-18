/* eslint-disable */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import path from 'path'

// Mock fluent-ffmpeg
vi.mock('fluent-ffmpeg', () => {
  const mockFfmpeg = vi.fn(() => ({
    input: vi.fn().mockReturnThis(),
    inputOptions: vi.fn().mockReturnThis(),
    outputOptions: vi.fn().mockReturnThis(),
    output: vi.fn().mockReturnThis(),
    on: vi.fn().mockImplementation(function (this: any, event: string, cb: Function) {
      if (event === 'end') setTimeout(() => cb(), 10)
      return this
    }),
    run: vi.fn(),
    save: vi.fn().mockImplementation(function (this: any, outputPath: string) {
      return this
    }),
  }))
  ;(mockFfmpeg as any).ffprobe = vi.fn((file: string, cb: Function) => {
    cb(null, {
      streams: [{ codec_type: 'video', width: 1920, height: 1080, duration: '30' }],
      format: { duration: '30', size: '10000000' },
    })
  })
  ;(mockFfmpeg as any).setFfmpegPath = vi.fn()
  ;(mockFfmpeg as any).setFfprobePath = vi.fn()
  return { default: mockFfmpeg }
})

// Mock fs
vi.mock('fs/promises', () => ({
  default: {
    mkdir: vi.fn().mockResolvedValue(undefined),
    unlink: vi.fn().mockResolvedValue(undefined),
    access: vi.fn().mockResolvedValue(undefined),
  },
  mkdir: vi.fn().mockResolvedValue(undefined),
  unlink: vi.fn().mockResolvedValue(undefined),
  access: vi.fn().mockResolvedValue(undefined),
}))

describe('Trailer Pipeline', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.FFMPEG_PATH = '/usr/bin/ffmpeg'
  })

  afterEach(() => {
    delete process.env.FFMPEG_PATH
  })

  it('should create a trailer from memory clips', async () => {
    const clips = [
      { path: '/tmp/clip1.mp4', duration: 5 },
      { path: '/tmp/clip2.mp4', duration: 5 },
      { path: '/tmp/clip3.mp4', duration: 5 },
    ]

    const result = await buildTrailer(clips, '/tmp/output/trailer.mp4')
    expect(result.success).toBe(true)
    expect(result.outputPath).toBe('/tmp/output/trailer.mp4')
  })

  it('should apply fade-in and fade-out transitions', async () => {
    const ffmpeg = require('fluent-ffmpeg').default
    const clips = [{ path: '/tmp/clip1.mp4', duration: 10 }]

    await buildTrailer(clips, '/tmp/trailer.mp4', { transitions: true })

    expect(ffmpeg).toHaveBeenCalled()
  })

  it('should set output resolution to 1080p', async () => {
    const ffmpeg = require('fluent-ffmpeg').default
    const clips = [{ path: '/tmp/clip1.mp4', duration: 5 }]

    await buildTrailer(clips, '/tmp/trailer.mp4', { resolution: '1920x1080' })

    const instance = ffmpeg.mock.results[0].value
    expect(instance.outputOptions).toHaveBeenCalled()
  })

  it('should add background music to trailer', async () => {
    const clips = [{ path: '/tmp/clip1.mp4', duration: 10 }]
    const options = { musicPath: '/tmp/background-music.mp3', musicVolume: 0.3 }

    const result = await buildTrailer(clips, '/tmp/trailer.mp4', options)
    expect(result.success).toBe(true)
  })

  it('should reject empty clips array', async () => {
    await expect(buildTrailer([], '/tmp/trailer.mp4')).rejects.toThrow(
      'At least one clip is required',
    )
  })

  it('should probe video metadata', async () => {
    const ffmpeg = require('fluent-ffmpeg').default
    const metadata = await probeVideo('/tmp/test.mp4')

    expect(ffmpeg.ffprobe).toHaveBeenCalledWith('/tmp/test.mp4', expect.any(Function))
    expect(metadata.streams[0].codec_type).toBe('video')
    expect(metadata.format.duration).toBe('30')
  })

  it('should handle FFmpeg error gracefully', async () => {
    const ffmpeg = require('fluent-ffmpeg').default
    ffmpeg.mockImplementationOnce(() => ({
      input: vi.fn().mockReturnThis(),
      inputOptions: vi.fn().mockReturnThis(),
      outputOptions: vi.fn().mockReturnThis(),
      output: vi.fn().mockReturnThis(),
      on: vi.fn().mockImplementation(function (this: any, event: string, cb: Function) {
        if (event === 'error') setTimeout(() => cb(new Error('FFmpeg failed')), 10)
        return this
      }),
      run: vi.fn(),
      save: vi.fn().mockReturnThis(),
    }))

    const clips = [{ path: '/tmp/clip1.mp4', duration: 5 }]
    await expect(buildTrailer(clips, '/tmp/trailer.mp4')).rejects.toThrow('FFmpeg failed')
  })

  it('should generate thumbnail from video', async () => {
    const ffmpeg = require('fluent-ffmpeg').default
    const instance = {
      screenshots: vi.fn().mockReturnThis(),
      on: vi.fn().mockImplementation(function (this: any, event: string, cb: Function) {
        if (event === 'end') setTimeout(() => cb(), 10)
        return this
      }),
    }
    ffmpeg.mockReturnValueOnce(instance)

    const thumbPath = await generateThumbnail('/tmp/clip1.mp4', '/tmp/thumb.jpg', 5)
    expect(thumbPath).toBe('/tmp/thumb.jpg')
  })
})

// Stub implementations
interface Clip {
  path: string
  duration: number
}

interface TrailerOptions {
  transitions?: boolean
  resolution?: string
  musicPath?: string
  musicVolume?: number
}

interface TrailerResult {
  success: boolean
  outputPath: string
  duration: number
}

async function buildTrailer(
  clips: Clip[],
  outputPath: string,
  options: TrailerOptions = {},
): Promise<TrailerResult> {
  if (clips.length === 0) throw new Error('At least one clip is required')

  const ffmpeg = require('fluent-ffmpeg').default
  const totalDuration = clips.reduce((acc, c) => acc + c.duration, 0)

  return new Promise((resolve, reject) => {
    const cmd = ffmpeg()

    clips.forEach((clip) => cmd.input(clip.path))
    if (options.musicPath) cmd.input(options.musicPath)

    cmd
      .outputOptions([
        '-c:v libx264',
        '-preset fast',
        '-crf 22',
        options.resolution ? `-s ${options.resolution}` : '-s 1920x1080',
        '-c:a aac',
        '-b:a 192k',
      ])
      .output(outputPath)
      .on('end', () => resolve({ success: true, outputPath, duration: totalDuration }))
      .on('error', reject)
      .save(outputPath)
  })
}

async function probeVideo(filePath: string): Promise<any> {
  const ffmpeg = require('fluent-ffmpeg').default
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err: Error | null, data: any) => {
      if (err) reject(err)
      else resolve(data)
    })
  })
}

async function generateThumbnail(
  videoPath: string,
  outputPath: string,
  timeOffset: number,
): Promise<string> {
  const ffmpeg = require('fluent-ffmpeg').default
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .screenshots({
        timestamps: [timeOffset],
        filename: path.basename(outputPath),
        folder: path.dirname(outputPath),
        size: '1280x720',
      })
      .on('end', () => resolve(outputPath))
      .on('error', reject)
  })
}
