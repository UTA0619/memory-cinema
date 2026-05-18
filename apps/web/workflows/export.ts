/* eslint-disable */
import { FatalError, RetryableError } from 'workflow'
import type { AspectRatio } from '../../../services/render-worker/src/aspect-ratio'

const log = (jobId: string, step: string, msg: string) =>
  console.log(JSON.stringify({ ts: new Date().toISOString(), jobId, step, msg }))

// ------------------------------------------------------------------
// Step functions
// ------------------------------------------------------------------

async function downloadSourceRender(jobId: string, sourceUrl: string): Promise<string> {
  'use step'
  log(jobId, 'downloadSourceRender', `start url=${sourceUrl}`)
  const { promises: fs } = await import('fs')
  const os = await import('os')
  const path = await import('path')

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `mc-export-${jobId}-`))
  const sourcePath = path.join(tmpDir, 'source.mp4')

  const res = await fetch(sourceUrl)
  if (!res.ok) throw new RetryableError(`Failed to download source render: ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  await fs.writeFile(sourcePath, buf)

  log(jobId, 'downloadSourceRender', `done size=${buf.byteLength}b`)
  return sourcePath
}

interface ExportResult {
  ratio: AspectRatio
  url: string
}

async function reframeAndUpload(
  jobId: string,
  sourcePath: string,
  ratios: AspectRatio[],
): Promise<ExportResult[]> {
  'use step'
  log(jobId, 'reframeAndUpload', `start ratios=${ratios.join(',')}`)

  const path = await import('path')
  const { reframeForSocialMedia } = await import('@memory-cinema/render-worker')
  const { uploadRenderToR2 } = await import('@memory-cinema/storage')

  const outputDir = path.dirname(sourcePath)
  const ratioSuffix: Record<string, string> = { '16:9': '16x9', '9:16': '9x16', '1:1': '1x1' }

  const results = await Promise.all(
    ratios.map(async (ratio) => {
      const outputPath = path.join(outputDir, `export_${ratioSuffix[ratio]}.mp4`)
      await reframeForSocialMedia({ sourcePath, ratio, outputPath })
      const url = (await uploadRenderToR2(
        outputPath,
        `${jobId}/exports/${ratioSuffix[ratio]}`,
      )) as string
      log(jobId, 'reframeAndUpload', `done ratio=${ratio} url=${url}`)
      return { ratio, url } as ExportResult
    }),
  )

  return results
}

async function saveExportUrls(jobId: string, exports: ExportResult[]): Promise<void> {
  'use step'
  log(jobId, 'saveExportUrls', `start count=${exports.length}`)

  const exportUrls: Record<string, string> = {}
  for (const e of exports) {
    exportUrls[e.ratio] = e.url
  }

  await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/render_jobs?id=eq.${jobId}`, {
    method: 'PATCH',
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      export_urls: exportUrls,
      updated_at: new Date().toISOString(),
    }),
  })

  log(jobId, 'saveExportUrls', 'done')
}

// ------------------------------------------------------------------
// Workflow orchestrator
// ------------------------------------------------------------------

export async function exportWorkflow(
  jobId: string,
  sourceUrl: string,
  ratios: AspectRatio[],
): Promise<{ exports: ExportResult[] }> {
  'use workflow'
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      jobId,
      workflow: 'exportWorkflow',
      msg: 'start',
      ratios,
    }),
  )

  if (!ratios || ratios.length === 0) throw new FatalError('exportWorkflow: ratios array is empty')

  const sourcePath = await downloadSourceRender(jobId, sourceUrl)
  const exports = await reframeAndUpload(jobId, sourcePath, ratios)
  await saveExportUrls(jobId, exports)

  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      jobId,
      workflow: 'exportWorkflow',
      msg: 'done',
      count: exports.length,
    }),
  )
  return { exports }
}
