/* eslint-disable */
import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'

export const metadata: Metadata = { title: 'User Management' }

interface UserRow {
  id: string
  email: string
  full_name: string | null
  plan: string | null
  render_count: number | null
  created_at: string
}

async function getUsers(limit = 50): Promise<UserRow[]> {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const { data, error } = await db
    .from('profiles')
    .select('id, email, full_name, plan, render_count, created_at')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)
  return (data ?? []) as UserRow[]
}

const TH_STYLE = {
  padding: '10px 16px',
  textAlign: 'left' as const,
  fontSize: 12,
  fontWeight: 600,
  color: '#6B7280',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.05em',
  borderBottom: '1px solid #2a2a2a',
}

const TD_STYLE = {
  padding: '12px 16px',
  fontSize: 14,
  borderBottom: '1px solid #1a1a1a',
  color: '#D1D5DB',
}

const PLAN_BADGE: Record<string, { label: string; color: string }> = {
  free: { label: 'Free', color: '#6B7280' },
  pro: { label: 'Pro', color: '#8B5CF6' },
  family: { label: 'Family', color: '#06B6D4' },
  lifetime: { label: 'Lifetime', color: '#F59E0B' },
}

export default async function UsersPage() {
  const users = await getUsers()

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700 }}>User Management</h1>
          <p style={{ margin: 0, color: '#6B7280', fontSize: 14 }}>
            {users.length} users (most recent)
          </p>
        </div>
      </div>

      <div
        style={{
          background: '#111',
          border: '1px solid #2a2a2a',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={TH_STYLE}>User</th>
              <th style={TH_STYLE}>Plan</th>
              <th style={TH_STYLE}>Renders</th>
              <th style={TH_STYLE}>Joined</th>
              <th style={TH_STYLE}>ID</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const badge = PLAN_BADGE[user.plan ?? 'free'] ?? PLAN_BADGE.free
              return (
                <tr key={user.id}>
                  <td style={TD_STYLE}>
                    <div style={{ fontWeight: 500, color: '#F9FAFB' }}>{user.full_name ?? '—'}</div>
                    <div style={{ fontSize: 12, color: '#6B7280' }}>{user.email}</div>
                  </td>
                  <td style={TD_STYLE}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontSize: 11,
                        fontWeight: 600,
                        background: badge.color + '22',
                        color: badge.color,
                      }}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td style={TD_STYLE}>{user.render_count ?? 0}</td>
                  <td style={TD_STYLE}>
                    {new Date(user.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td
                    style={{ ...TD_STYLE, fontFamily: 'monospace', fontSize: 11, color: '#4B5563' }}
                  >
                    {user.id.slice(0, 8)}…
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
