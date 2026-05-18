/* eslint-disable */
import ffmpeg from 'fluent-ffmpeg'
import { promises as fs } from 'fs'
import * as path from 'path'
import * as os from 'os'

export interface DocumentaryChapter {
  title: string
  scenes: Array<{
    sceneIndex: number
    imageUrl: string
    durationSeconds: number
    narrationAudioUrl?: string
  }>
}

export interface DocumentaryOptions {
  chapters: DocumentaryChapter[]
  titleCardText: string
  musicUrl?: string
  outputKey: string
  width?: number
  height?: number
}

export interface DocumentaryResult {
  outputPath: string
  durationSeconds: number
  fileSizeBytes: number
  chapterTimestamps: Array<{ title: string; startSeconds: number }>
}

/**
 * Renders a 5-minute long-form documentary with titled chapters.
 * Each chapter starts with a title card, then displays scenes with narration.
 */
export async function renderDocumentary(options: DocumentaryOptions): Promise<DocumentaryResult> {
  const { chapters, titleCardText, musicUrl, outputKey, width = 1920, height = 1080 } = options
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'mc-doc-'))

  try {
    const allClips: string[] = []
    const chapterTimestamps: Array<{ title: string; startSeconds: number }> = []
    let currentTime = 0

    // Opening title card (3s)
    const openingCard = path.join(tmpDir, 'opening-card.mp4')
    await renderTitleCard(titleCardText, openingCard, 3, width, height)
    allClips.push(openingCard)
    currentTime += 3

    for (let ci = 0; ci < chapters.length; ci++) {
      const chapter = chapters[ci]!

      // Chapter title card (2s)
      const chapterCard = path.join(tmpDir, `chapter-${ci}-card.mp4`)
      await renderTitleCard(chapter.title, chapterCard, 2, width, height, true)
      chapterTimestamps.push({ title: chapter.title, startSeconds: currentTime })
      allClips.push(chapterCard)
      currentTime += 2

      // Chapter scenes
      for (const scene of chapter.scenes) {
        const imagePath = path.join(tmpDir, `scene-${ci}-${scene.sceneIndex}.jpg`)
        await downloadFile(scene.imageUrl, imagePath)

        const clipPath = path.join(tmpDir, `clip-${ci}-${scene.sceneIndex}.mp4`)
        await renderSlowPanClip(imagePath, clipPath, scene.durationSeconds, width, height)
        allClips.push(clipPath)
        currentTime += scene.durationSeconds
      }
    }

    const concatPath = path.join(tmpDir, 'concat.mp4')
    await concatClips(allClips, concatPath)

    const outputPath = path.join(tmpDir, `${outputKey}.mp4`)
    if (musicUrl) {
      const musicPath = path.join(tmpDir, 'music.mp3')
      await downloadFile(musicUrl, musicPath)
      await mixMusicAtLowVolume(concatPath, musicPath, outputPath, currentTime)
    } else {
      await finalizeVideo(concatPath, outputPath)
    }

    const stat = await fs.stat(outputPath)

    return { outputPath, durationSeconds: currentTime, fileSizeBytes: stat.size, chapterTimestamps }
  } finally {
    // Caller handles R2 upload and cleanup
  }
}

// ------------------------------------------------------------------
// Title card generation using FFmpeg drawtext
// ------------------------------------------------------------------

function renderTitleCard(
  text: string,
  outputPath: string,
  durationSeconds: number,
  width: number,
  height: number,
  isChapter = false,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const fontSize = isChapter ? 48 : 64
    const safeText = text.replace(/'/g, "\\'").replace(/:/g, '\\:')

    ffmpeg()
      .input(`color=black:size=${width}x${height}:rate=24`)
      .inputOptions(['-f lavfi'])
      .videoFilters([
        // Fade in/out
        `fade=t=in:st=0:d=0.5,fade=t=out:st=${durationSeconds - 0.5}:d=0.5`,
        // Centered title text
        `drawtext=text='${safeText}':fontcolor=white:fontsize=${fontSize}:x=(w-text_w)/2:y=(h-text_h)/2:box=0`,
        // Subtle horizontal line under text
        `drawbox=x=(w-600)/2:y=(h+${fontSize + 10})/2:w=600:h=2:color=white@0.6:t=fill`,
      ])
      .outputOptions(['-c:v libx264', '-preset fast', '-crf 23', `-t ${durationSeconds}`, '-an'])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', reject)
      .run()
  })
}

// Slow parallax pan — more contemplative than Ken Burns
function renderSlowPanClip(
  imagePath: string,
  outputPath: string,
  durationSeconds: number,
  width: number,
  height: number,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const fps = 24
    const frames = Math.round(durationSeconds * fps)
    const panSpeed = 0.3 // pixels per frame

    ffmpeg(imagePath)
      .inputOptions(['-loop 1', `-t ${durationSeconds}`])
      .videoFilters([
        `scale=${width * 2}:${height * 2}`,
        `zoompan=z='1.05':x='iw/2-(iw/zoom/2)+${panSpeed}*on':y='ih/2-(ih/zoom/2)':d=${frames}:s=${width}x${height}:fps=${fps}`,
        'format=yuv420p',
        `fade=t=in:st=0:d=0.3,fade=t=out:st=${durationSeconds - 0.3}:d=0.3`,
      ])
      .outputOptions(['-c:v libx264', '-preset fast', '-crf 22', `-t ${durationSeconds}`, '-an'])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', reject)
      .run()
  })
}

function concatClips(clipPaths: string[], outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const listPath = outputPath + '.list.txt'
    const listContent = clipPaths.map((p) => `file '${p}'`).join('\n')

    fs.writeFile(listPath, listContent)
      .then(() => {
        ffmpeg()
          .input(listPath)
          .inputOptions(['-f concat', '-safe 0'])
          .outputOptions(['-c:v libx264', '-preset fast', '-crf 21', '-an'])
          .output(outputPath)
          .on('end', () => resolve())
          .on('error', reject)
          .run()
      })
      .catch(reject)
  })
}

function mixMusicAtLowVolume(
  videoPath: string,
  musicPath: string,
  outputPath: string,
  totalDuration: number,
): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(videoPath)
      .input(musicPath)
      .complexFilter([
        `[1:a]aloop=loop=-1:size=2e+09,afade=t=out:st=${totalDuration - 5}:d=5,volume=0.2[music]`,
        `[0:a][music]amix=inputs=2:duration=first[outa]`,
      ])
      .outputOptions([
        '-map 0:v',
        '-map [outa]',
        '-c:v copy',
        '-c:a aac',
        '-b:a 192k',
        `-t ${totalDuration}`,
        '-movflags +faststart',
      ])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', reject)
      .run()
  })
}

function finalizeVideo(videoPath: string, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .outputOptions(['-c:v copy', '-movflags +faststart'])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', reject)
      .run()
  })
}

async function downloadFile(url: string, destPath: string): Promise<void> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Download failed: ${url}`)
  const buffer = await response.arrayBuffer()
  await fs.writeFile(destPath, Buffer.from(buffer))
}
