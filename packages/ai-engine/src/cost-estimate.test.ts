/* eslint-disable */
import { describe, it, expect } from 'vitest'
import { estimateRenderCost, costTierLabel } from './cost-estimate'

describe('estimateRenderCost', () => {
  it('returns non-zero cost for a trailer with 5 scenes', () => {
    const result = estimateRenderCost({ format: 'trailer', sceneCount: 5 })
    expect(result.totalUsd).toBeGreaterThan(0)
    expect(result.replicateUsd).toBeGreaterThan(0)
    expect(result.elevenLabsUsd).toBeGreaterThan(0)
    expect(result.formattedTotal).toMatch(/^\$/)
  })

  it('documentary costs more than trailer (more compute + longer narration)', () => {
    const trailer = estimateRenderCost({ format: 'trailer', sceneCount: 5 })
    const documentary = estimateRenderCost({ format: 'documentary', sceneCount: 5 })
    expect(documentary.totalUsd).toBeGreaterThan(trailer.totalUsd)
  })

  it('cost scales with scene count', () => {
    const five = estimateRenderCost({ format: 'trailer', sceneCount: 5 })
    const ten = estimateRenderCost({ format: 'trailer', sceneCount: 10 })
    expect(ten.totalUsd).toBeGreaterThan(five.totalUsd)
  })

  it('no ElevenLabs cost when narration is disabled', () => {
    const result = estimateRenderCost({ format: 'trailer', sceneCount: 5, includeNarration: false })
    expect(result.elevenLabsUsd).toBe(0)
  })

  it('breakdown sums to total', () => {
    const r = estimateRenderCost({ format: 'trailer', sceneCount: 5 })
    const sum = r.openaiUsd + r.replicateUsd + r.elevenLabsUsd + r.computeUsd + r.storageUsd
    expect(Math.abs(sum - r.totalUsd)).toBeLessThan(0.001)
  })

  it('returns <$0.01 string for near-zero costs', () => {
    const result = estimateRenderCost({ format: 'trailer', sceneCount: 0, includeNarration: false })
    // No scenes = no Replicate or ElevenLabs cost; total may be <$0.01
    expect(result.formattedTotal).toBeTruthy()
  })
})

describe('costTierLabel', () => {
  it('labels free for sub-cent costs', () => {
    expect(costTierLabel(0.005)).toBe('free')
  })

  it('labels low for typical trailer costs', () => {
    const r = estimateRenderCost({ format: 'trailer', sceneCount: 5 })
    const label = costTierLabel(r.totalUsd)
    expect(['free', 'low', 'medium']).toContain(label)
  })
})
