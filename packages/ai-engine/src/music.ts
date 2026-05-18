/* eslint-disable */
/**
 * Royalty-free music library with emotion-based track selection.
 *
 * Tracks are stored in Cloudflare R2 under the `music/` prefix.
 * The catalog lives in this file so we ship zero external requests
 * for music metadata — track URLs are deterministic.
 *
 * To add new tracks: extend MUSIC_CATALOG and upload the MP3 to R2.
 */

export type Emotion =
  | 'joy'
  | 'nostalgia'
  | 'melancholy'
  | 'excitement'
  | 'peace'
  | 'tension'
  | 'love'

export interface MusicTrack {
  id: string
  title: string
  /** Artist or description for attribution */
  artist: string
  /** Duration in seconds */
  durationSeconds: number
  /** Primary emotions this track evokes */
  emotions: Emotion[]
  /** R2 object key under the music/ prefix */
  r2Key: string
  /** Beats per minute — used for edit-to-beat sync */
  bpm: number
  /** Musical energy level 0–1 */
  energy: number
}

// ------------------------------------------------------------------
// Catalog — royalty-free / CC0 tracks
// ------------------------------------------------------------------

export const MUSIC_CATALOG: MusicTrack[] = [
  // Joy tracks
  {
    id: 'joy-001',
    title: 'Sunlit Memories',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 180,
    emotions: ['joy', 'nostalgia'],
    r2Key: 'music/joy/sunlit-memories.mp3',
    bpm: 120,
    energy: 0.7,
  },
  {
    id: 'joy-002',
    title: 'Golden Hour',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 200,
    emotions: ['joy', 'peace'],
    r2Key: 'music/joy/golden-hour.mp3',
    bpm: 108,
    energy: 0.6,
  },
  // Nostalgia tracks
  {
    id: 'nostalgia-001',
    title: 'Faded Photographs',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 240,
    emotions: ['nostalgia', 'melancholy'],
    r2Key: 'music/nostalgia/faded-photographs.mp3',
    bpm: 76,
    energy: 0.4,
  },
  {
    id: 'nostalgia-002',
    title: 'Old Home Movies',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 210,
    emotions: ['nostalgia', 'love'],
    r2Key: 'music/nostalgia/old-home-movies.mp3',
    bpm: 84,
    energy: 0.45,
  },
  // Melancholy tracks
  {
    id: 'melancholy-001',
    title: 'Rain on Glass',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 270,
    emotions: ['melancholy', 'peace'],
    r2Key: 'music/melancholy/rain-on-glass.mp3',
    bpm: 60,
    energy: 0.3,
  },
  {
    id: 'melancholy-002',
    title: 'Empty Rooms',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 225,
    emotions: ['melancholy', 'nostalgia'],
    r2Key: 'music/melancholy/empty-rooms.mp3',
    bpm: 68,
    energy: 0.25,
  },
  // Excitement tracks
  {
    id: 'excitement-001',
    title: 'Heart Racing',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 155,
    emotions: ['excitement', 'joy'],
    r2Key: 'music/excitement/heart-racing.mp3',
    bpm: 138,
    energy: 0.9,
  },
  {
    id: 'excitement-002',
    title: 'Adventure Awaits',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 175,
    emotions: ['excitement', 'tension'],
    r2Key: 'music/excitement/adventure-awaits.mp3',
    bpm: 145,
    energy: 0.85,
  },
  // Peace tracks
  {
    id: 'peace-001',
    title: 'Morning Calm',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 300,
    emotions: ['peace', 'joy'],
    r2Key: 'music/peace/morning-calm.mp3',
    bpm: 72,
    energy: 0.35,
  },
  {
    id: 'peace-002',
    title: 'Still Waters',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 280,
    emotions: ['peace', 'melancholy'],
    r2Key: 'music/peace/still-waters.mp3',
    bpm: 65,
    energy: 0.28,
  },
  // Tension tracks
  {
    id: 'tension-001',
    title: 'Storm Building',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 190,
    emotions: ['tension', 'excitement'],
    r2Key: 'music/tension/storm-building.mp3',
    bpm: 130,
    energy: 0.8,
  },
  // Love tracks
  {
    id: 'love-001',
    title: 'Forever Young',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 220,
    emotions: ['love', 'nostalgia'],
    r2Key: 'music/love/forever-young.mp3',
    bpm: 88,
    energy: 0.55,
  },
  {
    id: 'love-002',
    title: 'Two Hearts',
    artist: 'Free Music Archive / CC0',
    durationSeconds: 235,
    emotions: ['love', 'joy'],
    r2Key: 'music/love/two-hearts.mp3',
    bpm: 96,
    energy: 0.6,
  },
]

// ------------------------------------------------------------------
// Emotion scoring
// ------------------------------------------------------------------

/**
 * Maps a cinematic style or render format to a list of preferred emotions.
 * Used when the memory has no explicit emotion annotation.
 */
const STYLE_EMOTION_DEFAULTS: Record<string, Emotion[]> = {
  vintage: ['nostalgia', 'melancholy'],
  noir: ['tension', 'melancholy'],
  epic: ['excitement', 'tension'],
  documentary: ['nostalgia', 'peace'],
  dreamlike: ['peace', 'love'],
  thriller: ['tension', 'excitement'],
  romance: ['love', 'nostalgia'],
  comedy: ['joy', 'excitement'],
  // Format fallbacks
  trailer: ['excitement', 'nostalgia'],
  documentary_format: ['nostalgia', 'peace'],
}

/**
 * Scores a track against a target emotion list.
 * Higher is better; a perfect match on all emotions scores 1.0.
 */
function scoreTrack(track: MusicTrack, targetEmotions: Emotion[]): number {
  if (targetEmotions.length === 0) return 0.5
  const matches = track.emotions.filter((e) => targetEmotions.includes(e)).length
  return matches / targetEmotions.length
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

export interface MusicSelectionOptions {
  /** Detected emotions from the memory (from AI classification) */
  emotions?: Emotion[]
  /** Cinematic style preset key (e.g. 'vintage', 'noir') */
  style?: string
  /** Minimum required track duration in seconds */
  minDurationSeconds?: number
  /** Seed for deterministic selection (e.g. memoryId hash) */
  seed?: number
}

export interface MusicSelection {
  track: MusicTrack
  /** Public CDN URL derived from R2 key */
  url: string
  score: number
}

/**
 * Selects the best-matching royalty-free music track for a memory render.
 *
 * Resolution order:
 * 1. Score all tracks against provided emotions
 * 2. Fall back to style-based emotion defaults if no emotions provided
 * 3. Among top-scoring tracks, pick deterministically using seed (so the
 *    same memory always gets the same music unless explicitly re-selected)
 */
export function selectMusicTrack(options: MusicSelectionOptions = {}): MusicSelection {
  const { emotions, style, minDurationSeconds = 0, seed = 0 } = options

  const targetEmotions: Emotion[] =
    emotions && emotions.length > 0 ? emotions : (STYLE_EMOTION_DEFAULTS[style ?? ''] ?? ['joy'])

  // Filter by minimum duration
  const candidates = MUSIC_CATALOG.filter((t) => t.durationSeconds >= minDurationSeconds)
  if (candidates.length === 0) throw new Error('selectMusicTrack: no tracks meet minimum duration')

  // Score and sort
  const scored = candidates
    .map((track) => ({ track, score: scoreTrack(track, targetEmotions) }))
    .sort((a, b) => b.score - a.score)

  // Take top candidates (score within 0.1 of best) for variety
  const topScore = scored[0].score
  const topCandidates = scored.filter((c) => c.score >= topScore - 0.1)

  // Deterministic pick from top candidates
  const picked = topCandidates[seed % topCandidates.length]

  const cdnBase = process.env.NEXT_PUBLIC_R2_CDN_URL ?? process.env.R2_CDN_URL ?? ''
  const url = `${cdnBase}/${picked.track.r2Key}`

  return { track: picked.track, url, score: picked.score }
}

/**
 * Returns all tracks for a given emotion, sorted by score.
 */
export function getTracksByEmotion(emotion: Emotion): MusicTrack[] {
  return MUSIC_CATALOG.filter((t) => t.emotions.includes(emotion)).sort(
    (a, b) => b.energy - a.energy,
  )
}

/**
 * Returns the full catalog, useful for admin browsing or testing.
 */
export function getMusicCatalog(): MusicTrack[] {
  return MUSIC_CATALOG
}
