/* eslint-disable */
import { FatalError, RetryableError } from 'workflow'

const log = (futureMemoryId: string, step: string, msg: string) =>
  console.log(JSON.stringify({ ts: new Date().toISOString(), futureMemoryId, step, msg }))

// ------------------------------------------------------------------
// Step functions
// ------------------------------------------------------------------

interface FutureMemoryRow {
  id: string
  title: string
  description: string | null
  intended_emotion: string
  category: string
  target_date: string | null
  vision_images: Array<{ url: string; caption?: string }> | null
}

async function fetchFutureMemory(futureMemoryId: string): Promise<FutureMemoryRow> {
  'use step'
  log(futureMemoryId, 'fetchFutureMemory', 'start')
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/future_memories?id=eq.${futureMemoryId}&select=id,title,description,intended_emotion,category,target_date,vision_images`
  const res = await fetch(url, {
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
    },
  })
  if (!res.ok) throw new RetryableError(`Supabase error: ${res.status}`)
  const rows = (await res.json()) as FutureMemoryRow[]
  if (!rows[0]) throw new FatalError(`Future memory ${futureMemoryId} not found`)
  log(futureMemoryId, 'fetchFutureMemory', `done title="${rows[0].title}"`)
  return rows[0]
}

interface ScenarioResult {
  script: string
  scenes: Array<{
    sceneIndex: number
    imagePrompt: string
    narration: string
    visualDescription: string
    durationSeconds: number
  }>
  emotionalArc: string
  musicMood: string
}

async function runScenarioGeneration(
  futureMemoryId: string,
  memory: FutureMemoryRow,
): Promise<ScenarioResult> {
  'use step'
  log(futureMemoryId, 'runScenarioGeneration', 'start')
  const { generateFutureScenario } = await import('@memory-cinema/ai-engine')
  const result = await generateFutureScenario({
    title: memory.title,
    description: memory.description ?? undefined,
    category: memory.category,
    intendedEmotion: memory.intended_emotion,
    targetDate: memory.target_date ?? undefined,
    visionImages: memory.vision_images ?? undefined,
  })
  log(futureMemoryId, 'runScenarioGeneration', `done scenes=${result.scenes.length}`)
  return result
}

async function saveScenario(futureMemoryId: string, scenario: ScenarioResult): Promise<void> {
  'use step'
  log(futureMemoryId, 'saveScenario', 'start')
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/future_memories?id=eq.${futureMemoryId}`,
    {
      method: 'PATCH',
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        scenario_text: scenario.script,
        scenario_scenes: scenario.scenes,
        status: 'active',
        updated_at: new Date().toISOString(),
      }),
    },
  )
  if (!res.ok) throw new RetryableError(`Failed to save scenario: ${res.status}`)
  log(futureMemoryId, 'saveScenario', 'done')
}

// ------------------------------------------------------------------
// Workflow orchestrator
// ------------------------------------------------------------------

export async function futureScenarioWorkflow(
  futureMemoryId: string,
  _userId: string,
): Promise<{ scenesCount: number }> {
  'use workflow'
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      futureMemoryId,
      workflow: 'futureScenarioWorkflow',
      msg: 'start',
    }),
  )

  const memory = await fetchFutureMemory(futureMemoryId)
  const scenario = await runScenarioGeneration(futureMemoryId, memory)
  await saveScenario(futureMemoryId, scenario)

  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      futureMemoryId,
      workflow: 'futureScenarioWorkflow',
      msg: 'done',
      scenesCount: scenario.scenes.length,
    }),
  )
  return { scenesCount: scenario.scenes.length }
}
