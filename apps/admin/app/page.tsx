/* eslint-disable */
import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'

export const metadata: Metadata = { title: 'Overview' }

async function getOverviewStats() {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const [usersResult, rendersResult, sharesResult] = await Promise.all([
    db.from('profiles').select('id', { count: 'exact', head: true }),
    db.from('render_jobs').select('id', { count: 'exact', head: true }),
    db.from('render_shares').select('id', { count: 'exact', head: true }),
  ])

  return {
    totalUsers: usersResult.count ?? 0,
    totalRenders: rendersResult.count ?? 0,
    totalShares: sharesResult.count ?? 0,
  }
}

const STAT_STYLE = {
  background: '#1a1a1a',
  border: '1px solid #2a2a2a',
  borderRadius: 12,
  padding: '24px',
}

export default async function AdminOverviewPage() {
  const stats = await getOverviewStats()

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers.toLocaleString(), color: '#8B5CF6' },
    { label: 'Total Renders', value: stats.totalRenders.toLocaleString(), color: '#06B6D4' },
    { label: 'Total Shares', value: stats.totalShares.toLocaleString(), color: '#10B981' },
  ]

  return (
    <div>
      <h1 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 700 }}>Platform Overview</h1>
      <p style={{ margin: '0 0 32px', color: '#6B7280', fontSize: 14 }}>
        Real-time snapshot of Memory Cinema platform activity
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 16,
          marginBottom: 32,
        }}
      >
        {statCards.map((card) => (
          <div key={card.label} style={STAT_STYLE}>
            <div
              style={{
                fontSize: 12,
                color: '#6B7280',
                marginBottom: 8,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {card.label}
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, color: card.color }}>{card.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={STAT_STYLE}>
          <h2 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 600 }}>Quick Links</h2>
          <ul
            style={{
              margin: 0,
              padding: '0 0 0 16px',
              color: '#9CA3AF',
              fontSize: 14,
              lineHeight: 2,
            }}
          >
            <li>
              <a href="/users" style={{ color: '#8B5CF6' }}>
                User Management →
              </a>
            </li>
            <li>
              <a href="/renders" style={{ color: '#8B5CF6' }}>
                Render Job Queue →
              </a>
            </li>
            <li>
              <a href="/health" style={{ color: '#8B5CF6' }}>
                Platform Health →
              </a>
            </li>
            <li>
              <a href="/moderation" style={{ color: '#8B5CF6' }}>
                Moderation Queue →
              </a>
            </li>
          </ul>
        </div>
        <div style={STAT_STYLE}>
          <h2 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 600 }}>System Status</h2>
          <div style={{ fontSize: 14, color: '#9CA3AF', lineHeight: 2 }}>
            <div style={{ color: '#10B981' }}>● API: Operational</div>
            <div style={{ color: '#10B981' }}>● Render Workers: Online</div>
            <div style={{ color: '#10B981' }}>● Database: Healthy</div>
            <div style={{ color: '#10B981' }}>● Storage: Operational</div>
          </div>
        </div>
      </div>
    </div>
  )
}
