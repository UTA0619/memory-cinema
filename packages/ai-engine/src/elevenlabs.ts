/**
 * ElevenLabs voice synthesis integration.
 * Synthesizes narration audio from text using the ElevenLabs API.
 */

const ELEVENLABS_API_BASE = 'https://api.elevenlabs.io/v1';

export interface SynthesisOptions {
  /** Similarity boost [0, 1]. Default 0.75 */
  similarityBoost?: number;
  /** Stability [0, 1]. Default 0.5 */
  stability?: number;
  /** Style exaggeration [0, 1]. Default 0 */
  style?: number;
  /** Use speaker boost. Default true */
  useSpeakerBoost?: boolean;
}

export interface SynthesisResult {
  audioBuffer: Buffer;
  characterCount: number;
}

const DEFAULT_MODEL_ID = 'eleven_multilingual_v2';
const MAX_RETRIES = 3;

/**
 * Synthesizes narration from text using ElevenLabs TTS API.
 * Automatically retries on HTTP 429 using the Retry-After header.
 */
export async function synthesizeNarration(
  text: string,
  voiceId: string,
  modelId: string = DEFAULT_MODEL_ID,
  options: SynthesisOptions = {},
): Promise<SynthesisResult> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY environment variable is not set');
  }

  const url = `${ELEVENLABS_API_BASE}/text-to-speech/${voiceId}`;

  const body = {
    text,
    model_id: modelId,
    voice_settings: {
      similarity_boost: options.similarityBoost ?? 0.75,
      stability: options.stability ?? 0.5,
      style: options.style ?? 0,
      use_speaker_boost: options.useSpeakerBoost ?? true,
    },
  };

  let attempt = 0;

  while (attempt < MAX_RETRIES) {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify(body),
    });

    if (response.status === 429) {
      const retryAfterHeader = response.headers.get('Retry-After');
      const retryAfterSeconds = retryAfterHeader ? parseInt(retryAfterHeader, 10) : 5;
      const waitMs = (isNaN(retryAfterSeconds) ? 5 : retryAfterSeconds) * 1000;

      attempt++;
      if (attempt >= MAX_RETRIES) {
        throw new Error(`ElevenLabs rate limit exceeded after ${MAX_RETRIES} retries`);
      }

      console.log(
        JSON.stringify({
          level: 'warn',
          msg: 'elevenlabs_rate_limited',
          attempt,
          retryAfterSeconds,
        }),
      );

      await new Promise((resolve) => setTimeout(resolve, waitMs));
      continue;
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(
        `ElevenLabs API error: ${response.status} ${response.statusText} — ${errorText}`,
      );
    }

    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuffer);
    const characterCount = text.length;

    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'elevenlabs_synthesis_complete',
        voiceId,
        modelId,
        characterCount,
        audioBytes: audioBuffer.byteLength,
      }),
    );

    return { audioBuffer, characterCount };
  }

  throw new Error('ElevenLabs synthesis failed after maximum retries');
}
