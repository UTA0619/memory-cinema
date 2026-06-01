/**
 * scripts/seed-demo.ts
 *
 * Seeds a demo / Apple reviewer account with realistic memories and renders.
 *
 * Usage:
 *   cd apps/mobile   (or from monorepo root)
 *   npx ts-node --skip-project ../../scripts/seed-demo.ts
 *
 * Requires environment variables:
 *   EXPO_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY  ← service role key (NOT anon key) to bypass RLS
 *   DEMO_USER_EMAIL            (default: reviewer@memorycinema.app)
 *   DEMO_USER_PASSWORD         (default: MemoryCinema2024!)
 */

import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!
const DEMO_EMAIL = process.env.DEMO_USER_EMAIL ?? 'reviewer@memorycinema.app'
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD ?? 'MemoryCinema2024!'

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('❌  Missing EXPO_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

// ── Demo memories ─────────────────────────────────────────────────────────────

const DEMO_MEMORIES = [
  {
    title: "Grandma's Kitchen at Christmas",
    description:
      'The smell of cinnamon rolls baking at 6am, flour on her apron, the radio playing carols softly. She let me press the cookie cutters — stars and reindeer. I was seven.',
    emotion: 'nostalgia',
    cover_emoji: '🌅',
    cover_color: '#78350F',
    has_render: true,
    render_status: 'done',
    tags: ['family', 'childhood', 'holidays'],
    ai_summary:
      'A warm, sensory childhood memory anchored in tradition and unconditional love. Strong nostalgic pull with a grandmother figure central to the emotional core.',
    scenes: [
      {
        number: 1,
        title: 'Before Dawn',
        description: 'The house is dark; only the kitchen light is on.',
        mood: 'Anticipation',
        color: '#D97706',
        timestamp: '0:00–0:18',
      },
      {
        number: 2,
        title: 'Flour Cloud',
        description: 'Grandma dusts the counter; flour rises like snow.',
        mood: 'Joy',
        color: '#F59E0B',
        timestamp: '0:18–0:38',
      },
      {
        number: 3,
        title: 'Cookie Cutters',
        description: 'Small hands pressing metal shapes into golden dough.',
        mood: 'Nostalgia',
        color: '#B45309',
        timestamp: '0:38–0:55',
      },
      {
        number: 4,
        title: 'Radio Carols',
        description: 'Soft music fills the kitchen as the oven door opens.',
        mood: 'Love',
        color: '#92400E',
        timestamp: '0:55–1:10',
      },
      {
        number: 5,
        title: 'First Bite',
        description: 'Warm cinnamon melts on the tongue — perfect.',
        mood: 'Wonder',
        color: '#D97706',
        timestamp: '1:10–1:30',
      },
    ],
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'First Solo Travel — Kyoto',
    description:
      "I was 24. Landed with one backpack and no itinerary. Found a tiny ramen shop down a side street — the owner didn't speak English, I didn't speak Japanese, but he made me a bowl with extra chashu and smiled.",
    emotion: 'wonder',
    cover_emoji: '✨',
    cover_color: '#0D9488',
    has_render: true,
    render_status: 'done',
    tags: ['travel', 'japan', 'solo', 'food'],
    ai_summary:
      'A coming-of-age travel memory defined by serendipitous human connection. The moment captures the exhilarating vulnerability of solo travel and the universal language of hospitality.',
    scenes: [
      {
        number: 1,
        title: 'Arrival',
        description: 'Shinkansen platform, rain, a backpack, freedom.',
        mood: 'Anticipation',
        color: '#0D9488',
        timestamp: '0:00–0:20',
      },
      {
        number: 2,
        title: 'Getting Lost',
        description: 'Narrow alleys, paper lanterns, no GPS signal.',
        mood: 'Wonder',
        color: '#14B8A6',
        timestamp: '0:20–0:42',
      },
      {
        number: 3,
        title: 'The Ramen Shop',
        description: 'Steam rising, kanji signs, a warm inviting light inside.',
        mood: 'Joy',
        color: '#F59E0B',
        timestamp: '0:42–1:00',
      },
      {
        number: 4,
        title: 'No Words Needed',
        description: "The owner's smile; extra chashu; a nod across the counter.",
        mood: 'Love',
        color: '#10B981',
        timestamp: '1:00–1:20',
      },
      {
        number: 5,
        title: 'Walking Back Alone',
        description: 'Lanterns reflected in puddles; completely at peace.',
        mood: 'Nostalgia',
        color: '#0D9488',
        timestamp: '1:20–1:30',
      },
    ],
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'The Night We Got Engaged',
    description:
      'She thought we were just going for a walk by the river. I had the ring in my jacket pocket for three days. When I finally did it, she said "yes" before I finished the question.',
    emotion: 'love',
    cover_emoji: '❤️',
    cover_color: '#9F1239',
    has_render: false,
    render_status: null,
    tags: ['love', 'engagement', 'river', 'night'],
    ai_summary:
      'An intimate proposal memory saturated with nervous anticipation and overwhelming love. The unfinished sentence answered before completion is the emotional peak.',
    scenes: null,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Watching the Aurora in Iceland',
    description:
      'Minus 12 degrees. We drove two hours from Reykjavík following a weather app forecast. Stood in a field for 40 minutes seeing nothing. Then the sky broke open — green and violet curtains dancing overhead.',
    emotion: 'wonder',
    cover_emoji: '✨',
    cover_color: '#1E1B4B',
    has_render: false,
    render_status: null,
    tags: ['iceland', 'aurora', 'travel', 'nature'],
    ai_summary:
      'A memory defined by patient anticipation rewarded with transcendent beauty. The contrast between cold waiting and sudden celestial revelation creates a powerful emotional arc.',
    scenes: null,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

const DEMO_RENDERS = [
  {
    memory_title: "Grandma's Kitchen at Christmas",
    style: 'Nostalgic Documentary',
    duration: '1:30',
    thumbnail_emoji: '🌅',
    thumbnail_color: '#78350F',
    video_url: null, // will use demo video in the player
  },
  {
    memory_title: 'First Solo Travel — Kyoto',
    style: 'Cinematic Trailer',
    duration: '1:00',
    thumbnail_emoji: '✨',
    thumbnail_color: '#0D9488',
    video_url: null,
  },
]

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🎬  Memory Cinema — Demo Seed Script\n')

  // 1. Ensure demo user exists
  console.log(`📧  Setting up demo account: ${DEMO_EMAIL}`)
  let userId: string

  const { data: existingUsers } = await supabase.auth.admin.listUsers()
  const existing = existingUsers?.users?.find((u) => u.email === DEMO_EMAIL)

  if (existing) {
    console.log(`   ✓ User already exists (${existing.id})`)
    userId = existing.id
    // Reset password in case it changed
    await supabase.auth.admin.updateUserById(userId, { password: DEMO_PASSWORD })
  } else {
    const { data: newUser, error } = await supabase.auth.admin.createUser({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      email_confirm: true,
      user_metadata: { display_name: 'Demo Reviewer', full_name: 'Demo Reviewer' },
    })
    if (error || !newUser.user) {
      console.error('   ❌ Failed to create user:', error?.message)
      process.exit(1)
    }
    userId = newUser.user.id
    console.log(`   ✓ Created user (${userId})`)
  }

  // 2. Clear existing demo data for this user
  console.log('\n🗑   Clearing existing demo data…')
  await supabase.from('renders').delete().eq('user_id', userId)
  await supabase.from('render_jobs').delete().eq('user_id', userId)
  await supabase.from('memories').delete().eq('user_id', userId)
  console.log('   ✓ Cleared')

  // 3. Insert memories
  console.log('\n🧠  Inserting demo memories…')
  const insertedMemoryIds: Record<string, string> = {}

  for (const mem of DEMO_MEMORIES) {
    const { data, error } = await supabase
      .from('memories')
      .insert({ ...mem, user_id: userId })
      .select('id, title')
      .single()

    if (error) {
      console.error(`   ❌ Failed to insert "${mem.title}":`, error.message)
      continue
    }
    insertedMemoryIds[mem.title] = data.id
    console.log(`   ✓ "${mem.title}" (${data.id})`)
  }

  // 4. Insert renders for memories that have has_render: true
  console.log('\n🎬  Inserting demo renders…')
  for (const ren of DEMO_RENDERS) {
    const memoryId = insertedMemoryIds[ren.memory_title]
    if (!memoryId) {
      console.warn(`   ⚠  Memory not found for render: "${ren.memory_title}"`)
      continue
    }

    const { data, error } = await supabase
      .from('renders')
      .insert({
        memory_id: memoryId,
        user_id: userId,
        memory_title: ren.memory_title,
        style: ren.style,
        duration: ren.duration,
        thumbnail_emoji: ren.thumbnail_emoji,
        thumbnail_color: ren.thumbnail_color,
        video_url: ren.video_url,
        created_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (error) {
      console.error(`   ❌ Failed to insert render for "${ren.memory_title}":`, error.message)
      continue
    }
    console.log(`   ✓ Render for "${ren.memory_title}" (${data.id})`)
  }

  // 5. Summary
  console.log('\n✅  Seed complete!\n')
  console.log('┌─────────────────────────────────────────────┐')
  console.log('│  Demo Account Credentials                   │')
  console.log('├─────────────────────────────────────────────┤')
  console.log(`│  Email:    ${DEMO_EMAIL.padEnd(33)}│`)
  console.log(`│  Password: ${DEMO_PASSWORD.padEnd(33)}│`)
  console.log('├─────────────────────────────────────────────┤')
  console.log('│  Memories seeded: ' + String(DEMO_MEMORIES.length).padEnd(26) + '│')
  console.log('│  Renders seeded:  ' + String(DEMO_RENDERS.length).padEnd(26) + '│')
  console.log('└─────────────────────────────────────────────┘')
  console.log('\nInclude these credentials in App Store Connect → Review Notes.')
}

main().catch((err) => {
  console.error('Fatal error:', err)
  process.exit(1)
})
