/**
 * OG Image for /share/[token]
 * Renders a 1200×630 dark cinematic card with the memory thumbnail,
 * title, and "Made with MemoryCinema" branding.
 *
 * This file is automatically picked up by Next.js as the og:image for
 * the /share/[token] route segment.
 */

import { ImageResponse } from 'next/og';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'edge';
export const alt = 'Memory Cinema — shared memory';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export default async function OGImage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  // Fetch share metadata
  const { data: share } = await supabase
    .from('render_shares')
    .select('memory_title, thumbnail_url, user_id')
    .eq('share_token', token)
    .maybeSingle();

  const title = share?.memory_title ?? 'A Beautiful Memory';
  const thumbnailUrl = share?.thumbnail_url ?? null;

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '1200px',
          height: '630px',
          backgroundColor: '#0a0a0a',
          fontFamily: 'serif',
        }}
      >
        {/* Left: thumbnail */}
        <div
          style={{
            display: 'flex',
            width: '630px',
            height: '630px',
            backgroundColor: '#111',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          {thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnailUrl}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ fontSize: '120px' }}>🎬</span>
            </div>
          )}
        </div>

        {/* Letterbox bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '40px',
            backgroundColor: '#000',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '40px',
            backgroundColor: '#000',
          }}
        />

        {/* Right: text content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '60px 56px',
            flex: 1,
            gap: '24px',
          }}
        >
          {/* Gold accent line */}
          <div
            style={{
              width: '48px',
              height: '3px',
              backgroundColor: '#c9a84c',
            }}
          />

          {/* Memory title */}
          <div
            style={{
              fontSize: '48px',
              fontWeight: 700,
              color: '#ffffff',
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </div>

          {/* Tagline */}
          <div
            style={{
              fontSize: '22px',
              color: 'rgba(255,255,255,0.5)',
              lineHeight: 1.4,
            }}
          >
            Your memories, cinematic.
          </div>

          {/* Branding */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginTop: 'auto',
              paddingTop: '32px',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#c9a84c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
              }}
            >
              🎞
            </div>
            <span
              style={{
                color: '#c9a84c',
                fontSize: '20px',
                fontWeight: 600,
                letterSpacing: '0.05em',
              }}
            >
              Made with MemoryCinema
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
