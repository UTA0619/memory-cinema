import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

function supabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}

async function authenticate(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  const db = supabase()
  const { data: { user }, error } = await db.auth.getUser(authHeader.replace('Bearer ', ''))
  if (error || !user) return null
  return user
}

/**
 * GET /api/render/history/[versionId]
 * Fetch a specific render version by ID.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ versionId: string }> },
) {
  const { versionId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { data, error } = await supabase()
      .from('render_versions')
      .select('*')
      .eq('id', versionId)
      .eq('user_id', user.id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') return NextResponse.json({ error: 'Version not found' }, { status: 404 })
      throw error
    }

    return NextResponse.json({ version: data })
  } catch (err) {
    Sentry.captureException(err, { tags: { versionId } })
    return NextResponse.json({ error: 'Failed to fetch render version' }, { status: 500 })
  }
}

/**
 * POST /api/render/history/[versionId]/restore
 * This endpoint intentionally does not exist — see the restore route below.
 *
 * DELETE /api/render/history/[versionId]
 * Manually delete a render version (and its R2 object) before it expires.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ versionId: string }> },
) {
  const { versionId } = await params
  const user = await authenticate(request)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const db = supabase()

    const { data: version } = await db
      .from('render_versions')
      .select('id, output_url')
      .eq('id', versionId)
      .eq('user_id', user.id)
      .single()

    if (!version) return NextResponse.json({ error: 'Version not found' }, { status: 404 })

    // Delete R2 objects via storage edge function
    if (version.output_url) {
      await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/delete-render-assets`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ versionId }),
        },
      ).catch(() => undefined) // non-fatal — R2 cleanup is best-effort
    }

    const { error } = await db
      .from('render_versions')
      .delete()
      .eq('id', versionId)
      .eq('user_id', user.id)

    if (error) throw error
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    Sentry.captureException(err, { tags: { versionId } })
    return NextResponse.json({ error: 'Failed to delete render version' }, { status: 500 })
  }
}
