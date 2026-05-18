/* eslint-disable */
import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'

export const metadata: Metadata = { title: 'Content Moderation' }

/**
 * Issue #133 – Content Moderation Queue
 * Displays flagged content for admin review.
 */

interface FlaggedItem {
  id: string
  content_type: string
  content_id: string
  reason: string
  reported_by: string | null
  status: string
  created_at: string
}

async function getFlaggedContent(limit = 50): Promise<FlaggedItem[]> {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const { data, error } = await db
    .from('moderation_queue')
    .select('id, content_type, content_id, reason, reported_by, status, created_at')
    .in('status', ['pending', 'under_review'])
    .order('created_at', { ascending: true })
    .limit(limit)

  if (error) throw new Error(error.message)
  return (data ?? []) as FlaggedItem[]
}

const STATUS_STYLE: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pending', color: '#F59E0B' },
  under_review: { label: 'In Review', color: '#06B6D4' },
  approved: { label: 'Approved', color: '#10B981' },
  removed: { label: 'Removed', color: '#EF4444' },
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

export default async function ModerationPage() {
  const items = await getFlaggedContent()

  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700 }}>Content Moderation Queue</h1>
      <p style={{ margin: '0 0 24px', color: '#6B7280', fontSize: 14 }}>
        {items.length} item{items.length !== 1 ? 's' : ''} pending review
      </p>

      {items.length === 0 ? (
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
          No items pending moderation.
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
                <th style={TH}>Type</th>
                <th style={TH}>Content ID</th>
                <th style={TH}>Reason</th>
                <th style={TH}>Status</th>
                <th style={TH}>Reported</th>
                <th style={TH}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const statusStyle = STATUS_STYLE[item.status] ?? {
                  label: item.status,
                  color: '#6B7280',
                }
                return (
                  <tr key={item.id}>
                    <td style={TD}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: 4,
                          fontSize: 11,
                          fontWeight: 600,
                          background: '#1F2937',
                          color: '#9CA3AF',
                        }}
                      >
                        {item.content_type}
                      </span>
                    </td>
                    <td style={{ ...TD, fontFamily: 'monospace', fontSize: 11, color: '#4B5563' }}>
                      {item.content_id.slice(0, 10)}…
                    </td>
                    <td style={TD}>{item.reason}</td>
                    <td style={TD}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: 4,
                          fontSize: 11,
                          fontWeight: 600,
                          background: statusStyle.color + '22',
                          color: statusStyle.color,
                        }}
                      >
                        {statusStyle.label}
                      </span>
                    </td>
                    <td style={TD}>
                      {new Date(item.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td style={TD}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <form
                          action={`/api/admin/moderation/${item.id}/approve`}
                          method="POST"
                          style={{ display: 'inline' }}
                        >
                          <button
                            type="submit"
                            style={{
                              padding: '4px 10px',
                              borderRadius: 4,
                              fontSize: 11,
                              fontWeight: 600,
                              background: '#10B98122',
                              color: '#10B981',
                              border: '1px solid #10B98144',
                              cursor: 'pointer',
                            }}
                          >
                            Approve
                          </button>
                        </form>
                        <form
                          action={`/api/admin/moderation/${item.id}/remove`}
                          method="POST"
                          style={{ display: 'inline' }}
                        >
                          <button
                            type="submit"
                            style={{
                              padding: '4px 10px',
                              borderRadius: 4,
                              fontSize: 11,
                              fontWeight: 600,
                              background: '#EF444422',
                              color: '#EF4444',
                              border: '1px solid #EF444444',
                              cursor: 'pointer',
                            }}
                          >
                            Remove
                          </button>
                        </form>
                      </div>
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
