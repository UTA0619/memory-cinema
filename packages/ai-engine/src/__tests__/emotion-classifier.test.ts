/* eslint-disable */
import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock OpenAI
vi.mock('openai', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: vi.fn(),
        },
      },
    })),
  }
})

describe('EmotionClassifier', () => {
  let mockOpenAI: any
  let mockCreate: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.clearAllMocks()
    const OpenAI = require('openai').default
    mockOpenAI = new OpenAI()
    mockCreate = mockOpenAI.chat.completions.create
  })

  it('should classify a joyful memory as joy', async () => {
    mockCreate.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content: JSON.stringify({ emotion: 'joy', confidence: 0.95, valence: 0.9 }),
          },
        },
      ],
    })

    const result = await classifyEmotion('My wedding day was absolutely magical')
    expect(result.emotion).toBe('joy')
    expect(result.confidence).toBeGreaterThan(0.8)
  })

  it('should classify a sad memory as sadness', async () => {
    mockCreate.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content: JSON.stringify({ emotion: 'sadness', confidence: 0.88, valence: -0.7 }),
          },
        },
      ],
    })

    const result = await classifyEmotion('Saying goodbye to my grandmother at the hospital')
    expect(result.emotion).toBe('sadness')
    expect(result.valence).toBeLessThan(0)
  })

  it('should handle ambiguous emotions with lower confidence', async () => {
    mockCreate.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content: JSON.stringify({ emotion: 'nostalgia', confidence: 0.6, valence: 0.2 }),
          },
        },
      ],
    })

    const result = await classifyEmotion('Looking at old photos from childhood')
    expect(result.confidence).toBeLessThan(0.8)
  })

  it('should return default emotion on OpenAI error', async () => {
    mockCreate.mockRejectedValueOnce(new Error('OpenAI API error'))

    const result = await classifyEmotionSafe('Some memory text')
    expect(result.emotion).toBe('neutral')
    expect(result.confidence).toBe(0)
  })

  it('should classify multiple memories in batch', async () => {
    const memories = [
      'Birthday party with friends',
      'First day at new job',
      'Car accident on the highway',
    ]

    mockCreate.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({ emotion: 'joy', confidence: 0.9, valence: 0.8 }),
          },
        },
      ],
    })

    const results = await Promise.all(memories.map((m) => classifyEmotion(m)))
    expect(results).toHaveLength(3)
    results.forEach((r) => {
      expect(r).toHaveProperty('emotion')
      expect(r).toHaveProperty('confidence')
      expect(r).toHaveProperty('valence')
    })
  })

  it('should parse valid JSON response', async () => {
    const mockResponse = { emotion: 'excitement', confidence: 0.92, valence: 0.85 }
    mockCreate.mockResolvedValueOnce({
      choices: [{ message: { content: JSON.stringify(mockResponse) } }],
    })

    const result = await classifyEmotion('Got accepted to my dream university!')
    expect(result).toMatchObject(mockResponse)
  })
})

// Stub implementations for test purposes
interface EmotionResult {
  emotion: string
  confidence: number
  valence: number
}

async function classifyEmotion(text: string): Promise<EmotionResult> {
  const OpenAI = require('openai').default
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content:
          'Classify the emotion in the given memory text. Return JSON with fields: emotion, confidence (0-1), valence (-1 to 1).',
      },
      { role: 'user', content: text },
    ],
    response_format: { type: 'json_object' },
  })
  return JSON.parse(response.choices[0].message.content!)
}

async function classifyEmotionSafe(text: string): Promise<EmotionResult> {
  try {
    return await classifyEmotion(text)
  } catch {
    return { emotion: 'neutral', confidence: 0, valence: 0 }
  }
}
