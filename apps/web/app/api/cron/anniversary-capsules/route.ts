/* eslint-disable */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'

/**
 * Cron: /api/cron/anniversary-capsules
 *
 * Runs daily at 06:00 UTC.
 * Scans future_memories for configurable anniversary milestones (1yr, 5yr, 10yr)
 * by comparing each memory's created_at date against today's date.
 * When a match is found, creates a new "anniversary capsule" future memory
 * locked 1 year from today, so the user can look back on this moment.
 *
 * Supported anniversary_years: [1, 5, 10] (configurable via
 * ANNIVERSARY_YEARS env var — comma-separated list of integers).
 *
 * Vercel Cron: invocations are authenticated via CRON_SECRET.
 */

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      route: 'cron/anniversary-capsules',
      msg,
      ...data,
    }),
  )

function supabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
}

function getAnniversaryYears(): number[] {
  const raw = process.env.ANNIVERSARY_YEARS ?? '1,5,10'
  return raw
    .split(',')
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !isNaN(n) && n > 0)
}

function isSameMonthDay(a: Date, b: Date): boolean {
  return a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() === b.getUTCDate()
}

function addYears(date: Date, years: number): Date {
  const d = new Date(date)
  d.setUTCFullYear(d.getUTCFullYear() + years)
  return d
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export async function GET(request: NextRequest) {
  // Authenticate Vercel cron invocation
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret) {
    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  const transaction = Sentry.startInactiveSpan({
    op: 'cron',
    name: 'anniversary-capsules',
  })

  try {
    const db = supabase()
    const today = new Date()
    today.setUTCHours(0, 0, 0, 0)
    const anniversaryYears = getAnniversaryYears()

    log('anniversary cron started', {
      today: formatDate(today),
      anniversaryYears,
    })

    // Load all future memories with their creation dates
    const { data: memories, error } = await db
      .from('future_memories')
      .select('id, user_id, title, category, intended_emotion, created_at')
      .order('created_at', { ascending: false })

    if (error) throw error

    if (!memories?.length) {
      log('no future memories found')
      return NextResponse.json({ created: 0, checked: 0 })
    }

    let checked = 0
    let created = 0
    const errors: string[] = []

    for (const memory of memories) {
      const createdAt = new Date(memory.created_at)
      createdAt.setUTCHours(0, 0, 0, 0)

      for (const years of anniversaryYears) {
        const anniversary = addYears(createdAt, years)

        if (!isSameMonthDay(anniversary, today)) continue

        // Check the year also matches
        if (anniversary.getUTCFullYear() !== today.getUTCFullYear()) continue

        checked++

        // Avoid duplicate anniversary capsules for the same memory + year
        const { data: existing } = await db
          .from('future_memories')
          .select('id')
          .eq('user_id', memory.user_id)
          .eq('source_memory_id', memory.id)
          .eq('anniversary_year', years)
          .maybeSingle()

        if (existing) {
          log('anniversary capsule already exists', {
            sourceMemoryId: memory.id,
            years,
          })
          continue
        }

        const revealDate = addYears(today, 1)

        const capsuleTitle = `${years}-Year Anniversary: "${memory.title}"`
        const description =
          `Today marks ${years} year${years > 1 ? 's' : ''} since you sealed the future memory ` +
          `"${memory.title}". This anniversary capsule will reveal on ` +
          `${revealDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.`

        try {
          const { error: insertError } = await db.from('future_memories').insert({
            user_id: memory.user_id,
            title: capsuleTitle,
            description,
            category: memory.category,
            intended_emotion: memory.intended_emotion,
            target_date: formatDate(revealDate),
            reveal_date: formatDate(revealDate),
            is_anniversary_capsule: true,
            source_memory_id: memory.id,
            anniversary_year: years,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })

          if (insertError) throw insertError

          created++
          log('anniversary capsule created', {
            userId: memory.user_id,
            sourceMemoryId: memory.id,
            years,
            revealDate: formatDate(revealDate),
          })
        } catch (insertErr) {
          const msg = insertErr instanceof Error ? insertErr.message : String(insertErr)
          errors.push(`memory ${memory.id} / ${years}yr: ${msg}`)
          Sentry.captureException(insertErr, {
            tags: { sourceMemoryId: memory.id, years },
          })
        }
      }
    }

    log('anniversary cron completed', { checked, created, errors: errors.length })

    return NextResponse.json({
      checked,
      created,
      today: formatDate(today),
      anniversaryYears,
      errors: errors.length ? errors : undefined,
    })
  } catch (err) {
    Sentry.captureException(err)
    const message = err instanceof Error ? err.message : 'Cron job failed'
    log('anniversary cron error', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  } finally {
    transaction.end()
  }
}
