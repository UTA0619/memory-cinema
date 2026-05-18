/* eslint-disable */
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: {
    template: '%s | Memory Cinema Admin',
    default: 'Memory Cinema Admin',
  },
  description: 'Internal admin dashboard for Memory Cinema platform operations.',
  robots: { index: false, follow: false },
}

const NAV_ITEMS = [
  { href: '/', label: 'Overview' },
  { href: '/users', label: 'Users' },
  { href: '/renders', label: 'Render Jobs' },
  { href: '/revenue', label: 'Revenue' },
  { href: '/ai-costs', label: 'AI Costs' },
  { href: '/moderation', label: 'Moderation' },
  { href: '/health', label: 'Platform Health' },
  { href: '/announcements', label: 'Announcements' },
]

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: 'system-ui, sans-serif',
          background: '#0a0a0a',
          color: '#f5f5f5',
        }}
      >
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          {/* Sidebar */}
          <nav
            style={{
              width: 220,
              background: '#111',
              borderRight: '1px solid #222',
              padding: '24px 0',
              flexShrink: 0,
            }}
          >
            <div style={{ padding: '0 20px 24px', borderBottom: '1px solid #222' }}>
              <span style={{ fontWeight: 700, fontSize: 15, color: '#8B5CF6' }}>MemoryCinema</span>
              <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>Admin Dashboard</div>
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: '12px 0' }}>
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    style={{
                      display: 'block',
                      padding: '8px 20px',
                      color: '#D1D5DB',
                      textDecoration: 'none',
                      fontSize: 14,
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Main content */}
          <main style={{ flex: 1, padding: '32px', overflow: 'auto' }}>{children}</main>
        </div>
      </body>
    </html>
  )
}
