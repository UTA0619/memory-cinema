/* eslint-disable */
import { z } from 'zod'

export const EntityNodeSchema = z.object({
  id: z.string(),
  type: z.enum(['person', 'place', 'theme']),
  name: z.string(),
  /** Number of memories referencing this entity */
  memoryCount: z.number().int().nonnegative(),
  /** IDs of memories containing this entity */
  memoryIds: z.array(z.string().uuid()),
})

export const EntityEdgeSchema = z.object({
  source: z.string(),
  target: z.string(),
  /** Number of memories where both entities co-occur */
  coOccurrences: z.number().int().positive(),
  memoryIds: z.array(z.string().uuid()),
})

export const MemoryRelationshipGraphSchema = z.object({
  userId: z.string().uuid(),
  nodes: z.array(EntityNodeSchema),
  edges: z.array(EntityEdgeSchema),
  generatedAt: z.string().datetime(),
})

export type EntityNode = z.infer<typeof EntityNodeSchema>
export type EntityEdge = z.infer<typeof EntityEdgeSchema>
export type MemoryRelationshipGraph = z.infer<typeof MemoryRelationshipGraphSchema>

interface MemoryRow {
  id: string
  tags: string[]
  raw_inputs?: Array<{ type: string }>
}

/**
 * Builds a relationship graph of people and places across a user's memories.
 * Nodes = unique entities; Edges = co-occurrence in same memory.
 */
export function buildRelationshipGraph(
  memories: MemoryRow[],
  userId: string,
): MemoryRelationshipGraph {
  const nodeMap = new Map<string, EntityNode>()
  const edgeMap = new Map<string, EntityEdge>()

  for (const memory of memories) {
    const tags = memory.tags ?? []
    if (tags.length === 0) continue

    // Add or update nodes for each tag
    for (const tag of tags) {
      const nodeId = `tag:${tag}`
      const existing = nodeMap.get(nodeId)
      if (existing) {
        existing.memoryCount++
        existing.memoryIds.push(memory.id)
      } else {
        nodeMap.set(nodeId, {
          id: nodeId,
          type: inferEntityType(tag),
          name: tag,
          memoryCount: 1,
          memoryIds: [memory.id],
        })
      }
    }

    // Create edges between tags that co-occur in the same memory
    for (let i = 0; i < tags.length; i++) {
      for (let j = i + 1; j < tags.length; j++) {
        const a = `tag:${tags[i]}`
        const b = `tag:${tags[j]}`
        const edgeId = [a, b].sort().join('--')
        const existing = edgeMap.get(edgeId)
        if (existing) {
          existing.coOccurrences++
          existing.memoryIds.push(memory.id)
        } else {
          edgeMap.set(edgeId, {
            source: a,
            target: b,
            coOccurrences: 1,
            memoryIds: [memory.id],
          })
        }
      }
    }
  }

  // Filter to nodes with ≥2 memories (meaningful connections only)
  const significantNodes = [...nodeMap.values()].filter((n) => n.memoryCount >= 2)
  const significantNodeIds = new Set(significantNodes.map((n) => n.id))

  // Keep only edges between significant nodes
  const significantEdges = [...edgeMap.values()].filter(
    (e) => significantNodeIds.has(e.source) && significantNodeIds.has(e.target),
  )

  return MemoryRelationshipGraphSchema.parse({
    userId,
    nodes: significantNodes,
    edges: significantEdges,
    generatedAt: new Date().toISOString(),
  })
}

function inferEntityType(tag: string): EntityNode['type'] {
  // Heuristic: capitalized words are likely people; location keywords → place
  const locationKeywords = [
    'park',
    'street',
    'city',
    'town',
    'beach',
    'lake',
    'mountain',
    'home',
    'school',
    'hospital',
  ]
  const lower = tag.toLowerCase()
  if (locationKeywords.some((kw) => lower.includes(kw))) return 'place'
  if (/^[A-Z]/.test(tag)) return 'person'
  return 'theme'
}
