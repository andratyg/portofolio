import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

const BADGE_MAP: Record<string, string> = {
  portfolio: '✦ PORTOFOLIO RESMI',
  project: '✦ STUDI KASUS PROYEK',
  blog: '✦ ARTIKEL BLOG & INSIGHT',
  experience: '✦ JEJAK & PENGALAMAN',
  about: '✦ PROFIL & TENTANG SAYA',
  certificates: '✦ SERTIFIKASI & KOMPETENSI',
  contact: '✦ HUBUNGI SAYA',
};

// Anyone can call this route, so keep each text short enough that it can
// only render a normal-looking card.
function clip(value: string | null, max: number): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const title = clip(searchParams.get('title'), 120) || 'Nara Andra Tyaga';
    const desc =
      clip(searchParams.get('desc'), 220) ||
      'Web Developer & UI/UX Designer spesialis Next.js, React, TypeScript, dan arsitektur cloud Firebase.';
    const type = (clip(searchParams.get('type'), 20) || 'portfolio').toLowerCase();
    const tagsParam = searchParams.get('tags');
    const badgeText = clip(searchParams.get('badge'), 40) || BADGE_MAP[type] || '✦ PORTOFOLIO RESMI';
    const dateParam = clip(searchParams.get('date'), 40);
    const readingTimeParam = clip(searchParams.get('readingTime') || searchParams.get('readTime'), 30);

    const tags = tagsParam
      ? tagsParam.slice(0, 200).split(',').map(t => clip(t, 30)).filter((t): t is string => !!t).slice(0, 4)
      : ['Next.js', 'React', 'TypeScript', 'Firebase'];

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            backgroundColor: '#07090e',
            padding: '60px 70px',
            fontFamily: 'sans-serif',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Subtle Ambient Radial Glows */}
          <div
            style={{
              position: 'absolute',
              top: -120,
              right: -100,
              width: 550,
              height: 550,
              borderRadius: 275,
              background: 'radial-gradient(circle, rgba(14, 165, 233, 0.22) 0%, rgba(14, 165, 233, 0) 70%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: -150,
              left: -120,
              width: 600,
              height: 600,
              borderRadius: 300,
              background: 'radial-gradient(circle, rgba(139, 92, 246, 0.22) 0%, rgba(139, 92, 246, 0) 70%)',
            }}
          />

          {/* Inner Decorative Framing Border */}
          <div
            style={{
              position: 'absolute',
              top: 24,
              bottom: 24,
              left: 24,
              right: 24,
              borderRadius: 28,
              border: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
            }}
          />

          {/* Top Bar: Brand & Category Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              zIndex: 10,
            }}
          >
            {/* Brand / Identity */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: 'linear-gradient(135deg, #0284c7 0%, #8b5cf6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontWeight: 900,
                  fontSize: 20,
                  letterSpacing: '0.05em',
                  marginRight: 16,
                  boxShadow: '0 4px 20px rgba(2, 132, 199, 0.4)',
                }}
              >
                NAT
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span
                  style={{
                    color: '#ffffff',
                    fontSize: 20,
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                  }}
                >
                  Nara Andra Tyaga
                </span>
                <span
                  style={{
                    color: '#94a3b8',
                    fontSize: 13,
                    fontWeight: 500,
                    marginTop: 2,
                  }}
                >
                  Web Developer · SMK Wikrama Bogor
                </span>
              </div>
            </div>

            {/* Top Right: Date, Reading Time & Category Badge */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {dateParam && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: 999,
                    padding: '8px 16px',
                    marginRight: 10,
                    color: '#94a3b8',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  {dateParam}
                </div>
              )}
              {readingTimeParam && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'rgba(56, 189, 248, 0.1)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    borderRadius: 999,
                    padding: '8px 16px',
                    marginRight: 10,
                    color: '#38bdf8',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {readingTimeParam}
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: 'rgba(255, 255, 255, 0.07)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: 999,
                  padding: '8px 22px',
                  color: '#38bdf8',
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
                }}
              >
                {badgeText}
              </div>
            </div>
          </div>

          {/* Middle Body: Headline & Description */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              margin: '32px 0',
              zIndex: 10,
              maxWidth: '1060px',
            }}
          >
            <div
              style={{
                fontSize: title.length > 55 ? 46 : 58,
                fontWeight: 900,
                color: '#ffffff',
                lineHeight: 1.14,
                letterSpacing: '-0.03em',
                marginBottom: 18,
                display: 'flex',
              }}
            >
              {title}
            </div>

            <div
              style={{
                fontSize: 22,
                color: '#94a3b8',
                lineHeight: 1.45,
                fontWeight: 400,
                display: 'flex',
              }}
            >
              {desc.length > 150 ? `${desc.slice(0, 147)}...` : desc}
            </div>
          </div>

          {/* Bottom Bar: Tech Stack & Verification URL */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              zIndex: 10,
            }}
          >
            {/* Tech Tags */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {tags.map((tag) => (
                <div
                  key={tag}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: 10,
                    padding: '8px 18px',
                    marginRight: 10,
                    color: '#e2e8f0',
                    fontSize: 15,
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                  }}
                >
                  <span style={{ color: '#38bdf8', marginRight: 6 }}>#</span>
                  {tag}
                </div>
              ))}
            </div>

            {/* Live Domain & Status */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.28)',
                borderRadius: 999,
                padding: '8px 20px',
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: '#10b981',
                  marginRight: 10,
                }}
              />
              <span
                style={{
                  color: '#6ee7b7',
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.02em',
                }}
              >
                naraandratyaga.my.id
              </span>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: {
          'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
        },
      }
    );
  } catch (error) {
    return new Response('Failed to generate OG image', { status: 500 });
  }
}
