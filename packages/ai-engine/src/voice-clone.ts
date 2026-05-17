/**
 * Custom voice cloning integration (Pro tier only).
 * Wraps ElevenLabs /v1/voices/add and DELETE /v1/voices/{voiceId}
 * to create and remove cloned voices. Both operations require a
 * Pro subscription tier.
 */

const ELEVENLABS_API_BASE = 'https://api.elevenlabs.io/v1';

export type SubscriptionTier = 'free' | 'plus' | 'pro';

export interface ClonedVoice {
  /** ElevenLabs voice ID of the newly created clone */
  voiceId: string;
  /** Display name of the cloned voice */
  name: string;
}

/**
 * Creates a cloned voice from audio sample URLs using the ElevenLabs
 * instant voice cloning API.
 *
 * Requires `subscriptionTier === 'pro'`.
 *
 * @param name              - Display name for the new voice
 * @param audioSampleUrls   - Public URLs of audio samples (WAV or MP3, 1–25 files)
 * @param description       - Optional description stored with the voice
 * @param subscriptionTier  - Caller's current subscription tier
 * @returns                 ClonedVoice containing the new voiceId and name
 */
export async function cloneVoice(
  name: string,
  audioSampleUrls: string[],
  subscriptionTier: SubscriptionTier,
  description?: string,
): Promise<ClonedVoice> {
  if (subscriptionTier !== 'pro') {
    throw new Error(
      'Voice cloning is a Pro tier feature. Upgrade your subscription to access custom voice cloning.',
    );
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY environment variable is not set');
  }

  if (!audioSampleUrls.length) {
    throw new Error('At least one audio sample URL is required for voice cloning');
  }

  // Fetch audio sample buffers and build FormData
  const formData = new FormData();
  formData.append('name', name);
  if (description) {
    formData.append('description', description);
  }

  // Download each sample and attach as a Blob
  await Promise.all(
    audioSampleUrls.map(async (url, index) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(
          `Failed to fetch audio sample at index ${index}: ${response.status} ${url}`,
        );
      }
      const arrayBuffer = await response.arrayBuffer();
      const contentType = response.headers.get('content-type') ?? 'audio/mpeg';
      const blob = new Blob([arrayBuffer], { type: contentType });
      const filename = url.split('/').pop() ?? `sample-${index}.mp3`;
      formData.append('files', blob, filename);
    }),
  );

  const addResponse = await fetch(`${ELEVENLABS_API_BASE}/voices/add`, {
    method: 'POST',
    headers: { 'xi-api-key': apiKey },
    body: formData,
  });

  if (!addResponse.ok) {
    const errorText = await addResponse.text().catch(() => addResponse.statusText);
    throw new Error(
      `ElevenLabs voice clone failed: ${addResponse.status} ${addResponse.statusText} — ${errorText}`,
    );
  }

  const data = (await addResponse.json()) as { voice_id: string };

  console.log(
    JSON.stringify({
      level: 'info',
      msg: 'voice_clone_created',
      voiceId: data.voice_id,
      name,
      sampleCount: audioSampleUrls.length,
    }),
  );

  return { voiceId: data.voice_id, name };
}

/**
 * Permanently deletes a cloned voice from the ElevenLabs account.
 *
 * Requires `subscriptionTier === 'pro'`.
 *
 * @param voiceId           - ElevenLabs voice ID to delete
 * @param subscriptionTier  - Caller's current subscription tier
 */
export async function deleteClonedVoice(
  voiceId: string,
  subscriptionTier: SubscriptionTier,
): Promise<void> {
  if (subscriptionTier !== 'pro') {
    throw new Error(
      'Voice cloning management is a Pro tier feature. Upgrade your subscription to manage cloned voices.',
    );
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY environment variable is not set');
  }

  const response = await fetch(`${ELEVENLABS_API_BASE}/voices/${voiceId}`, {
    method: 'DELETE',
    headers: { 'xi-api-key': apiKey },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(
      `ElevenLabs voice delete failed: ${response.status} ${response.statusText} — ${errorText}`,
    );
  }

  console.log(
    JSON.stringify({ level: 'info', msg: 'voice_clone_deleted', voiceId }),
  );
}
