/* eslint-disable */
import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'

export const metadata: Metadata = { title: 'Announcements' }

/**
 * Issue #135 – Announcement System (Admin side)
 * Create and manage platform-wide in-app announcements.
 */

interface Announcement {
  id: string
  title: string
  body: string
  type: string
  audience: string
  active: boolean
  created_at: string
  expires_at: string | null
}

async function getAnnouncements(): Promise<Announcement[]> {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const { data, error } = await db
    .from('announcements')
    .select('id, title, body, type, audience, active, created_at, expires_at')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) throw new Error(error.message)
  return (data ?? []) as Announcement[]
}

const TYPE_STYLE: Record<string, { label: string; color: string }> = {
  info: { label: 'Info', color: '#06B6D4' },
  warning: { label: 'Warning', color: '#F59E0B' },
  success: { label: 'Success', color: '#10B981' },
  critical: { label: 'Critical', color: '#EF4444' },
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

export default async function AnnouncementsPage() {
  const announcements = await getAnnouncements()
  const active = announcements.filter((a) => a.active)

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
          <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700 }}>Announcements</h1>
          <p style={{ margin: 0, color: '#6B7280', fontSize: 14 }}>
            {active.length} active · {announcements.length} total
          </p>
        </div>
        <a
          href="/announcements/new"
          style={{
            padding: '8px 16px',
            background: '#8B5CF6',
            color: 'white',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          + New Announcement
        </a>
      </div>

      {announcements.length === 0 ? (
        <div
          style={{
            background: '#111',
            border: '1px solid #2a2a2a',
            borderRadius: 12,
            padding: '48px',
            textAlign: 'center',
            color: '#4B5563',
          }}
        >
          No announcements yet. Create one to notify users in-app.
        </div>
      ) : (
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
                <th style={TH}>Title</th>
                <th style={TH}>Type</th>
                <th style={TH}>Audience</th>
                <th style={TH}>Status</th>
                <th style={TH}>Expires</th>
                <th style={TH}>Created</th>
              </tr>
            </thead>
            <tbody>
              {announcements.map((ann) => {
                const typeStyle = TYPE_STYLE[ann.type] ?? { label: ann.type, color: '#6B7280' }
                return (
                  <tr key={ann.id}>
                    <td style={TD}>
                      <div style={{ fontWeight: 500, color: '#F9FAFB' }}>{ann.title}</div>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>
                        {ann.body.slice(0, 60)}
                        {ann.body.length > 60 ? '…' : ''}
                      </div>
                    </td>
                    <td style={TD}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: 4,
                          fontSize: 11,
                          fontWeight: 600,
                          background: typeStyle.color + '22',
                          color: typeStyle.color,
                        }}
                      >
                        {typeStyle.label}
                      </span>
                    </td>
                    <td style={TD}>{ann.audience}</td>
                    <td style={TD}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: 4,
                          fontSize: 11,
                          fontWeight: 600,
                          background: ann.active ? '#10B98122' : '#6B728022',
                          color: ann.active ? '#10B981' : '#6B7280',
                        }}
                      >
                        {ann.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={TD}>
                      {ann.expires_at
                        ? new Date(ann.expires_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'Never'}
                    </td>
                    <td style={TD}>
                      {new Date(ann.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
