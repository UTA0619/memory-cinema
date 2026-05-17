import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import * as Sentry from '@sentry/nextjs';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

/**
 * Upload a Buffer to R2 and return a public URL.
 * Uses the S3-compatible R2 API via fetch.
 */
async function uploadToR2(key: string, buffer: Buffer, contentType: string): Promise<string> {
  const accountId = process.env.R2_ACCOUNT_ID!;
  const bucket = process.env.R2_BUCKET_NAME!;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID!;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY!;
  const publicUrl = process.env.R2_PUBLIC_URL!;

  // Build the R2 S3-compatible endpoint URL
  const endpoint = `https://${accountId}.r2.cloudflarestorage.com/${bucket}/${key}`;

  // Simple AWS Signature V4 via the built-in crypto for R2 PUT
  const { AwsClient } = await import('aws4fetch');
  const aws = new AwsClient({ accessKeyId, secretAccessKey });

  const response = await aws.fetch(endpoint, {
    method: 'PUT',
    headers: { 'Content-Type': contentType },
    body: buffer,
  });

  if (!response.ok) {
    throw new Error(`R2 upload failed: ${response.status} ${response.statusText}`);
  }

  return `${publicUrl}/${key}`;
}

/**
 * POST /api/render/[jobId]/narration-preview
 *
 * Synthesizes ElevenLabs narration for the first N scenes of a render job,
 * uploads each audio clip to R2, and returns a map of scene index → audio URL.
 *
 * Request body:
 *   { sceneCount?: number }   — defaults to 2
 *
 * Response:
 *   { audioUrls: Record<number, string> }
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params;

  try {
    // Authenticate caller
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.slice(7);
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse body
    let sceneCount = 2;
    try {
      const body = await request.json();
      if (typeof body.sceneCount === 'number' && body.sceneCount > 0) {
        sceneCount = Math.min(body.sceneCount, 10); // cap at 10 for preview
      }
    } catch {
      // no body or invalid JSON — use default
    }

    // Fetch the render job and verify ownership
    const { data: job, error: jobError } = await supabase
      .from('render_jobs')
      .select('id, user_id, memory_id, status, narration_style, voice_id')
      .eq('id', jobId)
      .single();

    if (jobError || !job) {
      console.error(
        JSON.stringify({ level: 'error', msg: 'render_job_not_found', jobId, userId: user.id }),
      );
      return NextResponse.json({ error: 'Render job not found' }, { status: 404 });
    }

    if (job.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch memory scenes (limited to preview count)
    const { data: scenes, error: scenesError } = await supabase
      .from('memory_scenes')
      .select('id, description, emotion, duration_seconds, scene_index')
      .eq('memory_id', job.memory_id)
      .order('scene_index', { ascending: true })
      .limit(sceneCount);

    if (scenesError || !scenes || scenes.length === 0) {
      return NextResponse.json({ error: 'No scenes found for this memory' }, { status: 404 });
    }

    // Dynamically import to keep bundle lean
    const { synthesizeNarration } = await import('@memory-cinema/ai-engine');
    const { generateNarrationScript } = await import('@memory-cinema/ai-engine');
    const { selectVoice } = await import('@memory-cinema/ai-engine');

    // Generate narration lines for the preview scenes
    const style = (job.narration_style as 'cinematic' | 'intimate' | 'epic') ?? 'cinematic';
    const sceneInputs = scenes.map((s: { description: string; emotion?: string; duration_seconds?: number }) => ({
      description: s.description,
      emotion: s.emotion,
      durationSeconds: s.duration_seconds,
    }));

    const script = await generateNarrationScript(sceneInputs, style);

    // Select voice
    const firstEmotion = (scenes[0]?.emotion as Parameters<typeof selectVoice>[0]) ?? 'nostalgia';
    const voice = selectVoice(firstEmotion, job.voice_id ?? undefined);

    // Synthesize each narration line and upload to R2
    const audioUrls: Record<number, string> = {};

    await Promise.all(
      script.lines.map(async (line, index) => {
        if (!line.trim()) return;

        const { audioBuffer } = await synthesizeNarration(line, voice.id);

        const r2Key = `narration-previews/${jobId}/scene-${index}-${Date.now()}.mp3`;
        const url = await uploadToR2(r2Key, audioBuffer, 'audio/mpeg');

        audioUrls[index] = url;
      }),
    );

    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'narration_preview_complete',
        jobId,
        sceneCount: scenes.length,
        style,
        voiceId: voice.id,
      }),
    );

    return NextResponse.json({ audioUrls }, { status: 200 });
  } catch (err) {
    Sentry.captureException(err);
    console.error(
      JSON.stringify({ level: 'error', msg: 'narration_preview_unhandled', err: String(err) }),
    );
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
