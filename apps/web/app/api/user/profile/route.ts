/* eslint-disable */
/**
 * PATCH /api/user/profile
 *
 * Progressive profile update endpoint.
 * Accepts a partial user profile payload and merges it into the existing profile.
 * Used during and after onboarding to collect profile information incrementally.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { captureException } from '@/lib/monitoring'

function serviceClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

// Only allow the fields that can be progressively updated
const ProfilePatchSchema = z.object({
  display_name: z.string().min(1).max(100).optional(),
  avatar_url: z.string().url().optional(),
  bio: z.string().max(500).optional(),
  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  timezone: z.string().optional(),
  notification_preferences: z
    .object({
      render_complete: z.boolean().optional(),
      weekly_digest: z.boolean().optional(),
      product_updates: z.boolean().optional(),
    })
    .optional(),
  onboarding_completed: z.boolean().optional(),
  onboarding_step: z.number().int().min(0).optional(),
})

export async function PATCH(request: NextRequest) {
  const userId = request.headers.get('x-user-id')
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parseResult = ProfilePatchSchema.safeParse(body)
  if (!parseResult.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parseResult.error.flatten() },
      { status: 422 },
    )
  }

  const updates = parseResult.data
  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
  }

  try {
    const db = serviceClient()

    const { data, error } = await db
      .from('user_profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single()

    if (error) {
      await captureException(error, { userId, operation: 'profile_update' })
      return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
    }

    return NextResponse.json({ profile: data }, { status: 200 })
  } catch (err) {
    await captureException(err, { userId, operation: 'profile_update' })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * GET /api/user/profile
 *
 * Returns the current user's profile.
 */
export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-user-id')
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const db = serviceClient()
    const { data, error } = await db.from('user_profiles').select('*').eq('id', userId).single()

    if (error) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    return NextResponse.json({ profile: data }, { status: 200 })
  } catch (err) {
    await captureException(err, { userId, operation: 'profile_get' })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
