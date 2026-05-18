/* eslint-disable */
import { describe, it, expect } from 'vitest'
import { selectMusicTrack, getTracksByEmotion, getMusicCatalog, MUSIC_CATALOG } from './music'

describe('selectMusicTrack', () => {
  it('returns a track when called with no options', () => {
    const result = selectMusicTrack()
    expect(result.track).toBeDefined()
    expect(result.url).toContain(result.track.r2Key)
    expect(result.score).toBeGreaterThanOrEqual(0)
  })

  it('selects a joy track when joy emotion is requested', () => {
    const result = selectMusicTrack({ emotions: ['joy'] })
    expect(result.track.emotions).toContain('joy')
  })

  it('selects a nostalgia track for vintage style', () => {
    const result = selectMusicTrack({ style: 'vintage' })
    const hasMatch = result.track.emotions.some((e) => ['nostalgia', 'melancholy'].includes(e))
    expect(hasMatch).toBe(true)
  })

  it('selects deterministically with the same seed', () => {
    const a = selectMusicTrack({ emotions: ['joy'], seed: 42 })
    const b = selectMusicTrack({ emotions: ['joy'], seed: 42 })
    expect(a.track.id).toBe(b.track.id)
  })

  it('can select different tracks with different seeds', () => {
    // With enough tracks there should be variance across seeds
    const ids = new Set(
      Array.from({ length: 10 }, (_, i) => selectMusicTrack({ seed: i }).track.id),
    )
    expect(ids.size).toBeGreaterThan(1)
  })

  it('respects minDurationSeconds', () => {
    const result = selectMusicTrack({ minDurationSeconds: 200 })
    expect(result.track.durationSeconds).toBeGreaterThanOrEqual(200)
  })

  it('throws when minDurationSeconds is impossibly large', () => {
    expect(() => selectMusicTrack({ minDurationSeconds: 99999 })).toThrow()
  })
})

describe('getTracksByEmotion', () => {
  it('returns only tracks containing the requested emotion', () => {
    const tracks = getTracksByEmotion('tension')
    for (const t of tracks) {
      expect(t.emotions).toContain('tension')
    }
  })
})

describe('getMusicCatalog', () => {
  it('returns the full catalog', () => {
    expect(getMusicCatalog()).toHaveLength(MUSIC_CATALOG.length)
  })

  it('every track has required fields', () => {
    for (const track of getMusicCatalog()) {
      expect(track.id).toBeTruthy()
      expect(track.r2Key).toMatch(/^music\//)
      expect(track.emotions.length).toBeGreaterThan(0)
      expect(track.durationSeconds).toBeGreaterThan(0)
      expect(track.bpm).toBeGreaterThan(0)
    }
  })
})
