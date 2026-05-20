/* eslint-disable */
import Link from 'next/link'

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: '#0A0A0F',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 24px',
        textAlign: 'center',
      }}
    >
      {/* Film grain */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.04,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundSize: '128px 128px',
          zIndex: 9999,
        }}
      />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <p
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            color: 'rgba(201,168,76,0.25)',
            fontSize: 'clamp(80px, 15vw, 140px)',
            fontWeight: 700,
            margin: '0 0 0 0',
            lineHeight: 1,
          }}
        >
          404
        </p>
        <h1
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            color: '#F5F0E8',
            fontSize: 'clamp(22px, 4vw, 32px)',
            fontWeight: 700,
            margin: '-12px 0 12px 0',
          }}
        >
          This scene was cut
        </h1>
        <p
          style={{
            color: '#8A9BB0',
            fontSize: 15,
            lineHeight: 1.6,
            maxWidth: 380,
            margin: '0 auto 36px',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          The page you're looking for doesn't exist or has been moved to the editing room floor.
        </p>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <Link
            href="/memories"
            style={{
              backgroundColor: '#C9A84C',
              color: '#0A0A0F',
              padding: '12px 28px',
              borderRadius: 12,
              fontWeight: 700,
              fontSize: 14,
              textDecoration: 'none',
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            Back to Memories
          </Link>
          <Link
            href="/"
            style={{
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'rgba(245,240,232,0.7)',
              padding: '12px 28px',
              borderRadius: 12,
              fontWeight: 500,
              fontSize: 14,
              textDecoration: 'none',
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            Go Home
          </Link>
        </div>
      </div>
    </main>
  )
}
