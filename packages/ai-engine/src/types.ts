import type { EmotionType, Scene } from '@memory-cinema/types'

export interface EmotionClassificationResult {
  dominant: EmotionType
  scores: Record<EmotionType, number>
  confidence: number
}

export interface SceneDecompositionResult {
  scenes: Omit<Scene, 'id' | 'memoryId' | 'generatedImageUrl' | 'narrationText'>[]
}

export interface NarrationScriptResult {
  script: string
  style: 'poetic' | 'journalistic' | 'intimate'
  estimatedDurationSeconds: number
}
