import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['genkit', '@genkit-ai/google-genai'],
  // Remove console.log in production to reduce JS overhead
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },
  // Tree-shake large packages — reduces unused JS significantly
  experimental: {
    optimizePackageImports: [
      'framer-motion',
      'lucide-react',
      'date-fns',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-toast',
      '@radix-ui/react-slot',
      '@radix-ui/react-tooltip',
      '@radix-ui/react-avatar',
      '@radix-ui/react-checkbox',
      '@radix-ui/react-collapsible',
      '@radix-ui/react-accordion',
      'zustand',
    ],
  },
  async headers() {
    const isDev = process.env.NODE_ENV === 'development';
    const scriptSources = [
      "'self'",
      isDev ? "'unsafe-eval'" : '',
      "'unsafe-inline'",
      'https://apis.google.com',
      'https://*.firebaseio.com',
      'https://*.googleapis.com',
      'https://va.vercel-scripts.com',
      'https://challenges.cloudflare.com',
      'https://www.google.com/recaptcha/',
      'https://www.gstatic.com/recaptcha/',
    ].filter(Boolean).join(' ');

    const cspDirectives = [
      "default-src 'self'",
      // script-src: self + Firebase + Vercel Analytics/Speed Insights + Turnstile + reCAPTCHA (App Check)
      `script-src ${scriptSources}`,
      // Explicit script-src-elem prevents Chrome from falling back to script-src and printing noisy CSP warnings
      `script-src-elem ${scriptSources}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: https: blob:",
      "font-src 'self' data: https://fonts.gstatic.com",
      // Keep https: so portfolio live demo iframes (ProjectDetailModal, ProjectCaseStudyClient, ProjectDetailClient) keep working.
      `frame-src 'self' https: ${isDev ? "http:" : ""} https://*.firebaseapp.com https://*.google.com https://apis.google.com https://open.spotify.com https://challenges.cloudflare.com https://www.google.com/recaptcha/`.replace(/\s+/g, ' '),
      // connect-src: Firebase + App Check + Vercel Insights beacon + Turnstile + reCAPTCHA + Dev HMR WebSocket & RSC fetch
      [
        "connect-src 'self'",
        isDev ? 'ws: wss: http://localhost:* ws://localhost:* http://127.0.0.1:* ws://127.0.0.1:*' : '',
        'https://*.googleapis.com',
        'https://*.firebaseio.com',
        'https://identitytoolkit.googleapis.com',
        'https://securetoken.googleapis.com',
        'https://firestore.googleapis.com',
        'https://content-firebaseappcheck.googleapis.com',
        'https://va.vercel-scripts.com',
        'https://vitals.vercel-insights.com',
        'https://challenges.cloudflare.com',
        'https://www.google.com/recaptcha/',
        'https://www.gstatic.com/recaptcha/',
      ].filter(Boolean).join(' '),
      ...(!isDev ? [
        "require-trusted-types-for 'script'",
        "trusted-types default nextjs#bundler next-image-loader gapi#gapi goog#html",
      ] : []),
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join('; ');

    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspDirectives,
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
          {
            key: 'Cross-Origin-Resource-Policy',
            value: 'same-origin',
          },
          {
            key: 'X-Permitted-Cross-Domain-Policies',
            value: 'none',
          },
        ],
      },
      {
        // Social link previewers and cross-origin embeds need to fetch generated OG cards.
        source: '/api/og',
        headers: [{ key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' }],
      },
      {
        // The admin pages are disallowed in robots.txt; this also keeps them
        // out of search results if another site links to them.
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/admin',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'naraandratyaga.my.id',
          },
        ],
        destination: 'https://www.naraandratyaga.my.id/:path*',
        permanent: true,
      },
    ];
  },
  images: {
    // AVIF/WebP first — modern browsers get 30-50% smaller images
    formats: ['image/avif', 'image/webp'],
    // Granular device sizes to eliminate oversized images on mobile viewports
    deviceSizes: [360, 414, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // 1 year cache for optimized images — huge performance win on repeat visits
    minimumCacheTTL: 31536000,
    // Explicit HTTPS allowlist so /_next/image cannot be abused to proxy arbitrary hosts.
    // Add a new hostname here before using images from another domain.
    remotePatterns: [
      { protocol: 'https', hostname: 'i.ibb.co' },
      { protocol: 'https', hostname: 'i.ibb.co.com' },
      { protocol: 'https', hostname: 'cdn.iconscout.com' },
      { protocol: 'https', hostname: 'cdn-icons-png.flaticon.com' },
      { protocol: 'https', hostname: 'e7.pngegg.com' },
      { protocol: 'https', hostname: 'thumb.wikimedia.org' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'picsum.photos' },
    ],
  }
};

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

export default withBundleAnalyzer(nextConfig);
