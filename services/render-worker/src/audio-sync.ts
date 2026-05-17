/**
 * Audio timing synchronizer.
 * Adjusts scene durations to match narration timing and mixes
 * narration with background music using FFmpeg.
 */

import ffmpeg from 'fluent-ffmpeg';

export interface SceneWithDuration {
  /** Unique scene identifier */
  id: string;
  /** Current scene duration in seconds */
  durationSeconds: number;
  [key: string]: unknown;
}

/**
 * Adjusts scene durations proportionally so they sum to match the total
 * narration duration. Each scene is scaled by the ratio:
 * (narration duration for that scene) / (original scene duration).
 *
 * If a narration duration entry is missing for a scene, that scene's
 * duration is left unchanged.
 */
export function adjustSceneDurationsToNarration(
  scenes: SceneWithDuration[],
  narrationDurationsSeconds: number[],
): SceneWithDuration[] {
  return scenes.map((scene, index) => {
    const narrationDuration = narrationDurationsSeconds[index];
    if (narrationDuration === undefined || narrationDuration <= 0) {
      return scene;
    }

    return {
      ...scene,
      durationSeconds: narrationDuration,
    };
  });
}

/**
 * Mixes narration audio with background music using FFmpeg.
 *
 * Signal levels:
 *  - Narration: 0 dB (full volume, volume=1)
 *  - Music: −12 dB (0.25 volume)
 *  - Music fade-out begins 3 seconds before end
 *
 * @param narrationPath - Path to narration audio file (e.g. MP3)
 * @param musicPath     - Path to background music file (e.g. MP3)
 * @param outputPath    - Destination path for the mixed output (MP3)
 */
export function mixNarrationAndMusic(
  narrationPath: string,
  musicPath: string,
  outputPath: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    // We need the narration duration to calculate the fade-out start time.
    ffmpeg.ffprobe(narrationPath, (probeErr, metadata) => {
      if (probeErr) {
        return reject(new Error(`FFprobe failed on narration: ${probeErr.message}`));
      }

      const totalDuration = metadata.format.duration ?? 0;
      const fadeStartSeconds = Math.max(0, totalDuration - 3);

      /**
       * Filter graph explanation:
       *  [0:a]                     → narration input at full volume (1.0)
       *  [1:a]volume=0.25          → music at −12 dB
       *  afade=type=out on music   → fade-out last 3 seconds
       *  amix=inputs=2:duration=first:dropout_transition=3
       *    → mix both streams, use narration length as total duration,
       *      smooth drop-out transition
       */
      const filterComplex =
        `[0:a]volume=1.0[narration];` +
        `[1:a]volume=0.25,afade=t=out:st=${fadeStartSeconds}:d=3[music];` +
        `[narration][music]amix=inputs=2:duration=first:dropout_transition=3[mixed]`;

      ffmpeg()
        .input(narrationPath)
        .input(musicPath)
        .complexFilter(filterComplex, 'mixed')
        .audioCodec('libmp3lame')
        .audioBitrate('192k')
        .output(outputPath)
        .on('start', (cmd) => {
          console.log(
            JSON.stringify({ level: 'info', msg: 'ffmpeg_mix_start', cmd }),
          );
        })
        .on('end', () => {
          console.log(
            JSON.stringify({
              level: 'info',
              msg: 'ffmpeg_mix_complete',
              outputPath,
              totalDuration,
            }),
          );
          resolve();
        })
        .on('error', (err) => {
          console.error(
            JSON.stringify({ level: 'error', msg: 'ffmpeg_mix_error', err: err.message }),
          );
          reject(err);
        })
        .run();
    });
  });
}
