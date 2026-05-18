/* eslint-disable */
import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'

export const metadata: Metadata = { title: 'AI Cost Monitoring' }

/**
 * Issue #132 – AI Cost Monitoring
 * Displays cost per user and per render type, sourced from ai_usage_logs.
 */

interface CostByStyle {
  style: string
  render_count: number
  total_tokens: number
  estimated_cost_usd: number
  avg_cost_per_render: number
}

interface CostByUser {
  user_id: string
  render_count: number
  total_tokens: number
  estimated_cost_usd: number
}

const TOKEN_COST_PER_MILLION = 3.0 // approx Claude Sonnet input/output blended

async function getCostData(): Promise<{
  byStyle: CostByStyle[]
  topUsers: CostByUser[]
  totalCostMtd: number
}> {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const { data: rawLogs } = await db
    .from('ai_usage_logs')
    .select('user_id, style, total_tokens, created_at')
    .gte('created_at', startOfMonth.toISOString())
    .order('created_at', { ascending: false })
    .limit(5000)

  const logs = rawLogs ?? []

  // Aggregate by style
  const styleMap = new Map<string, { count: number; tokens: number }>()
  const userMap = new Map<string, { count: number; tokens: number }>()

  for (const log of logs) {
    const s = log.style ?? 'unknown'
    const existing = styleMap.get(s) ?? { count: 0, tokens: 0 }
    styleMap.set(s, {
      count: existing.count + 1,
      tokens: existing.tokens + (log.total_tokens ?? 0),
    })

    const u = log.user_id ?? 'anonymous'
    const eu = userMap.get(u) ?? { count: 0, tokens: 0 }
    userMap.set(u, { count: eu.count + 1, tokens: eu.tokens + (log.total_tokens ?? 0) })
  }

  const byStyle: CostByStyle[] = Array.from(styleMap.entries())
    .map(([style, { count, tokens }]) => {
      const cost = (tokens / 1_000_000) * TOKEN_COST_PER_MILLION
      return {
        style,
        render_count: count,
        total_tokens: tokens,
        estimated_cost_usd: cost,
        avg_cost_per_render: count > 0 ? cost / count : 0,
      }
    })
    .sort((a, b) => b.estimated_cost_usd - a.estimated_cost_usd)

  const topUsers: CostByUser[] = Array.from(userMap.entries())
    .map(([user_id, { count, tokens }]) => ({
      user_id,
      render_count: count,
      total_tokens: tokens,
      estimated_cost_usd: (tokens / 1_000_000) * TOKEN_COST_PER_MILLION,
    }))
    .sort((a, b) => b.estimated_cost_usd - a.estimated_cost_usd)
    .slice(0, 20)

  const totalCostMtd = byStyle.reduce((sum, s) => sum + s.estimated_cost_usd, 0)

  return { byStyle, topUsers, totalCostMtd }
}

const TH = {
  padding: '10px 16px',
  textAlign: 'left' as const,
  fontSize: 12,
  fontWeight: 600,
  color: '#6B7280',
  textTransform: 'uppercase' as const,
  borderBottom: '1px solid #2a2a2a',
}
const TD = {
  padding: '12px 16px',
  fontSize: 13,
  borderBottom: '1px solid #1a1a1a',
  color: '#D1D5DB',
}

export default async function AiCostsPage() {
  const { byStyle, topUsers, totalCostMtd } = await getCostData()

  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700 }}>AI Cost Monitoring</h1>
      <p style={{ margin: '0 0 24px', color: '#6B7280', fontSize: 14 }}>
        Month-to-date AI inference costs by render style and user
      </p>

      <div
        style={{
          background: '#111',
          border: '1px solid #2a2a2a',
          borderRadius: 12,
          padding: '24px',
          marginBottom: 24,
        }}
      >
        <div
          style={{ fontSize: 12, color: '#6B7280', textTransform: 'uppercase', marginBottom: 4 }}
        >
          Total MTD Cost
        </div>
        <div style={{ fontSize: 36, fontWeight: 700, color: '#F59E0B' }}>
          ${totalCostMtd.toFixed(2)}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* By style */}
        <div
          style={{
            background: '#111',
            border: '1px solid #2a2a2a',
            borderRadius: 12,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '16px 16px 12px',
              borderBottom: '1px solid #2a2a2a',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            Cost by Render Style
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={TH}>Style</th>
                <th style={TH}>Renders</th>
                <th style={TH}>Cost</th>
                <th style={TH}>Avg/Render</th>
              </tr>
            </thead>
            <tbody>
              {byStyle.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ ...TD, color: '#4B5563', textAlign: 'center' }}>
                    No data for this month
                  </td>
                </tr>
              ) : (
                byStyle.map((row) => (
                  <tr key={row.style}>
                    <td style={TD}>{row.style}</td>
                    <td style={TD}>{row.render_count}</td>
                    <td style={{ ...TD, color: '#F59E0B' }}>
                      ${row.estimated_cost_usd.toFixed(2)}
                    </td>
                    <td style={TD}>${row.avg_cost_per_render.toFixed(4)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Top users */}
        <div
          style={{
            background: '#111',
            border: '1px solid #2a2a2a',
            borderRadius: 12,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '16px 16px 12px',
              borderBottom: '1px solid #2a2a2a',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            Top 20 Users by Cost
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={TH}>User ID</th>
                <th style={TH}>Renders</th>
                <th style={TH}>Cost</th>
              </tr>
            </thead>
            <tbody>
              {topUsers.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ ...TD, color: '#4B5563', textAlign: 'center' }}>
                    No data for this month
                  </td>
                </tr>
              ) : (
                topUsers.map((row) => (
                  <tr key={row.user_id}>
                    <td style={{ ...TD, fontFamily: 'monospace', fontSize: 11, color: '#4B5563' }}>
                      {row.user_id.slice(0, 12)}…
                    </td>
                    <td style={TD}>{row.render_count}</td>
                    <td style={{ ...TD, color: '#F59E0B' }}>
                      ${row.estimated_cost_usd.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
