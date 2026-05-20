/* eslint-disable */
import Link from 'next/link'

export default function HomePage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: '#0A0A0F',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        padding: '0 24px',
      }}
    >
      {/* Ambient glow blobs */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            top: '30%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            width: 600,
            height: 400,
            borderRadius: '50%',
            background: 'rgba(201,168,76,0.07)',
            filter: 'blur(120px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '25%',
            left: '30%',
            width: 400,
            height: 300,
            borderRadius: '50%',
            background: 'rgba(127,29,29,0.12)',
            filter: 'blur(100px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '20%',
            right: '20%',
            width: 320,
            height: 320,
            borderRadius: '50%',
            background: 'rgba(13,148,136,0.08)',
            filter: 'blur(100px)',
          }}
        />
      </div>

      {/* Letterbox bars */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '7vh',
          background: 'black',
          zIndex: 10,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '7vh',
          background: 'black',
          zIndex: 10,
          pointerEvents: 'none',
        }}
      />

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

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 20, textAlign: 'center', maxWidth: 640 }}>
        {/* Pre-title */}
        <p
          style={{
            color: 'rgba(201,168,76,0.65)',
            fontSize: 11,
            letterSpacing: '0.35em',
            textTransform: 'uppercase',
            marginBottom: 24,
            margin: '0 0 24px 0',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          An AI-powered memory experience
        </p>

        {/* Main title */}
        <h1
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            color: '#C9A84C',
            fontSize: 'clamp(52px, 8vw, 88px)',
            fontWeight: 700,
            lineHeight: 1,
            margin: '0 0 24px 0',
            textShadow: '0 0 60px rgba(201,168,76,0.25)',
          }}
        >
          Memory
          <br />
          Cinema
        </h1>

        {/* Tagline */}
        <p
          style={{
            color: 'rgba(245,240,232,0.65)',
            fontSize: 'clamp(15px, 2.2vw, 19px)',
            lineHeight: 1.6,
            margin: '0 0 4px 0',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          Transform your most precious moments into
        </p>
        <p
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontStyle: 'italic',
            color: '#F5F0E8',
            fontSize: 'clamp(15px, 2.2vw, 19px)',
            lineHeight: 1.6,
            margin: '0 0 48px 0',
          }}
        >
          cinematic films you'll treasure forever.
        </p>

        {/* CTAs */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
          }}
        >
          <Link
            href="/welcome"
            style={{
              backgroundColor: '#C9A84C',
              color: '#0A0A0F',
              padding: '15px 32px',
              borderRadius: 14,
              fontWeight: 700,
              fontSize: 15,
              textDecoration: 'none',
              display: 'inline-block',
              boxShadow: '0 0 36px rgba(201,168,76,0.3)',
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            Start your journey
          </Link>
          <Link
            href="/memories"
            style={{
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'rgba(245,240,232,0.8)',
              padding: '15px 32px',
              borderRadius: 14,
              fontWeight: 600,
              fontSize: 15,
              textDecoration: 'none',
              display: 'inline-block',
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            View demo
          </Link>
        </div>

        {/* Social proof */}
        <div
          style={{
            marginTop: 48,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
          }}
        >
          {[
            { stat: '12k+', label: 'Memories created' },
            { stat: '4.9★', label: 'App Store rating' },
            { stat: '98%', label: 'Satisfaction' },
          ].map((item) => (
            <div key={item.stat} style={{ textAlign: 'center' }}>
              <p
                style={{
                  color: '#F5F0E8',
                  fontSize: 16,
                  fontWeight: 700,
                  margin: '0 0 2px 0',
                  fontFamily: '"Playfair Display", Georgia, serif',
                }}
              >
                {item.stat}
              </p>
              <p
                style={{
                  color: 'rgba(138,155,176,0.6)',
                  fontSize: 11,
                  margin: 0,
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
