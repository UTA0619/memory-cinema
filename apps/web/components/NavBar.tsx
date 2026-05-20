/* eslint-disable */
import Link from 'next/link'

interface NavBarProps {
  active?: 'memories' | 'timeline' | 'renders'
}

export function NavBar({ active }: NavBarProps) {
  const GOLD = '#C9A84C'
  const CREAM = '#F5F0E8'
  const SILVER = '#8A9BB0'
  const NAVY = '#0D1117'

  const NAV_LINKS = [
    { href: '/memories', label: 'Memories', key: 'memories' as const },
    { href: '/timeline', label: 'Timeline', key: 'timeline' as const },
    { href: '/renders', label: 'Renders', key: 'renders' as const },
  ]

  return (
    <>
      <header
        style={{
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          backgroundColor: 'rgba(10,10,15,0.96)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '0 24px',
            height: 62,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              color: GOLD,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '0.01em',
              textDecoration: 'none',
              flexShrink: 0,
              lineHeight: 1,
            }}
          >
            MemoryCinema
          </Link>

          {/* Nav links */}
          <nav style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            {NAV_LINKS.map(({ href, label, key }) => {
              const isActive = active === key
              return (
                <Link
                  key={key}
                  href={href}
                  className="mc-nav-link"
                  data-active={isActive ? 'true' : 'false'}
                  style={{
                    color: isActive ? CREAM : SILVER,
                    fontSize: 14,
                    fontWeight: isActive ? 600 : 400,
                    textDecoration: 'none',
                    padding: '6px 14px',
                    borderRadius: 8,
                    position: 'relative',
                    transition: 'color 0.15s, background 0.15s',
                    backgroundColor: isActive ? 'rgba(255,255,255,0.06)' : 'transparent',
                  }}
                >
                  {label}
                  {isActive && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: -1,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 20,
                        height: 2,
                        borderRadius: 1,
                        backgroundColor: GOLD,
                      }}
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Right: Add button + Avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <Link
              href="/memories/new"
              style={{
                backgroundColor: 'rgba(201,168,76,0.12)',
                color: GOLD,
                border: '1px solid rgba(201,168,76,0.25)',
                padding: '6px 14px',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              + Add
            </Link>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'rgba(201,168,76,0.14)',
                border: `1.5px solid rgba(201,168,76,0.35)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: GOLD,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              T
            </div>
          </div>
        </div>
      </header>

      <style>{`
        .mc-nav-link:hover {
          color: #F5F0E8 !important;
          background: rgba(255,255,255,0.06) !important;
        }
      `}</style>
    </>
  )
}
