import { jsonLdHtml } from '@/lib/json-ld';
import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Bricolage_Grotesque, Caveat } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeContext';
import { LanguageProvider } from '@/components/providers/LanguageContext';
import { AudioFXProvider } from '@/components/providers/AudioFXContext';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';
import { SecurityProvider } from '@/components/providers/SecurityProvider';
import { AchievementProvider } from '@/components/providers/AchievementContext';
import { SplashScreen } from '@/components/layout/SplashScreen';
import { RouteProgressBar } from '@/components/layout/RouteProgressBar';
import { PageTransition } from '@/components/layout/PageTransition';
import { MotionProvider } from '@/components/providers/MotionProvider';
import { ProjectStoreProvider } from '@/stores/ProjectStore';
import { ClientShell } from '@/components/providers/ClientShell';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { DEFAULT_THEME, READY_THEME_IDS, THEME_COOKIE, THEME_COOKIE_MAX_AGE } from '@/themes/registry';
import {
  SITE_URL,
  OWNER_NAME,
  PERSON_ID,
  WEBSITE_ID,
  OWNER_PHOTO,
  OWNER_SAME_AS,
  ownerOgImage,
  ownerPhotoSchema,
} from '@/lib/seo';

// ─── Fonts ───────────────────────────────────────────────────────────────────
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-hand',
  weight: ['500', '700'],
  display: 'swap',
});

// ─── Viewport ────────────────────────────────────────────────────────────────
export const viewport: Viewport = {
  themeColor: '#2f4bff',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

// ─── SEO Constants ───────────────────────────────────────────────────────────
const BASE_URL   = SITE_URL;
const FULL_NAME  = OWNER_NAME;
const ROLE       = 'Web Developer & Student';
const SCHOOL     = 'SMK Wikrama Bogor';
const PROGRAM    = 'PPLG';

const TITLE       = `${FULL_NAME} | Web Developer · ${SCHOOL}`;
const DESCRIPTION = `Portofolio Nara Andra Tyaga (Andra), siswa ${PROGRAM} ${SCHOOL} yang membangun web dengan Next.js, React, dan Firebase. Lihat proyek dan sertifikat saya.`;

// ─── Metadata ────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: TITLE,
    template: `%s | ${FULL_NAME}`,
  },
  description: DESCRIPTION,
  keywords: [
    'Nara Andra Tyaga',
    'Andra Tyaga',
    'Web Developer',
    'Next.js Developer',
    'React Developer',
    'Frontend Engineer',
    'UI/UX Design',
    'Firebase Developer',
    'SMK Wikrama PPLG',
    'Portofolio Web Developer'
  ],

  authors: [{ name: FULL_NAME, url: BASE_URL }],
  creator: FULL_NAME,
  publisher: FULL_NAME,

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  // No canonical here: a layout canonical is inherited by every page that
  // forgets its own, which tells Google those pages are copies of the homepage.
  alternates: {
    types: {
      'application/rss+xml': '/feed.xml',
    },
  },

  // ── Open Graph (WhatsApp, Discord, Facebook, LINE, dll)
  // The real portrait, so link previews and Google both see the face next to the name.
  openGraph: {
    type: 'profile',
    firstName: 'Nara Andra',
    lastName: 'Tyaga',
    username: 'andratyg',
    title: TITLE,
    description: DESCRIPTION,
    url: BASE_URL,
    siteName: FULL_NAME,
    images: [ownerOgImage],
    locale: 'id_ID',
  },

  // ── Twitter / X Card: "summary" keeps a portrait photo uncropped
  twitter: {
    card: 'summary',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: OWNER_PHOTO.url, alt: FULL_NAME }],
  },

  verification: {
    google: 'cu0oN6kGs748IQbeUkW1eFLhaKDJwYpJ6Gn9daxm9tk',
  },

  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
    shortcut: '/favicon.ico',
  },
  manifest: '/manifest.json',

  other: {
    'geo.region': 'ID-JB',
    'geo.placename': 'Bogor, Jawa Barat, Indonesia',
  },
};

// ─── JSON-LD: one connected graph ────────────────────────────────────────────
// Person and WebSite carry fixed @ids, so every page's schema (ProfilePage,
// BlogPosting author, ContactPage) points back to this same person and photo.
// No FAQPage: Google requires FAQ markup to match questions visible on the page.
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: FULL_NAME,
      givenName: 'Nara Andra',
      familyName: 'Tyaga',
      alternateName: ['Andra', 'Andra Tyaga', 'Nara Andra'],
      description: `Siswa ${PROGRAM} di ${SCHOOL} dan web developer dari Bogor.`,
      url: BASE_URL,
      image: ownerPhotoSchema,
      sameAs: OWNER_SAME_AS,
      jobTitle: ROLE,
      affiliation: {
        '@type': 'EducationalOrganization',
        name: SCHOOL,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Bogor',
          addressRegion: 'Jawa Barat',
          addressCountry: 'ID',
        },
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Bogor',
        addressRegion: 'Jawa Barat',
        addressCountry: 'ID',
      },
      nationality: { '@type': 'Country', name: 'Indonesia' },
      knowsAbout: [
        'Next.js', 'React', 'TypeScript', 'JavaScript', 'Firebase',
        'Tailwind CSS', 'Framer Motion', 'HTML', 'CSS', 'Node.js',
        'Git', 'Figma', 'Web Development', 'UI/UX Design',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: FULL_NAME,
      alternateName: ['Portofolio Andra', 'Nara Andra Tyaga Portfolio'],
      url: BASE_URL,
      description: DESCRIPTION,
      inLanguage: 'id-ID',
      publisher: { '@id': PERSON_ID },
    },
  ],
};

// ─── Layout ─────────────────────────────────────────────────────────────────
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(){try{var d=document.documentElement;d.setAttribute('data-theme','light');var tm=document.cookie.match(/(?:^|; )${THEME_COOKIE}=([^;]*)/),tv=tm?decodeURIComponent(tm[1]):'';if(!tm&&localStorage.getItem('${THEME_COOKIE}')==='gelap'){localStorage.removeItem('${THEME_COOKIE}');document.cookie='${THEME_COOKIE}=kamar-gelap; path=/; max-age=${THEME_COOKIE_MAX_AGE}; samesite=lax';if(location.pathname==='/'){location.reload();return}tv='kamar-gelap';}d.setAttribute('data-tema',${JSON.stringify(READY_THEME_IDS)}.indexOf(tv)>-1?tv:'${DEFAULT_THEME}');var l=localStorage.getItem('karyapro-lang');if(l!=='en'&&l!=='id'){l=(navigator.language||'').slice(0,2).toLowerCase()==='en'?'en':'id';}if(l!=='id')d.classList.add('pre-hydration-swap');}catch(e){}try{if(sessionStorage.getItem('nara-intro-seen'))document.documentElement.classList.add('intro-seen');}catch(e){}}();`
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(){if(typeof window==='undefined'||!window.trustedTypes||!window.trustedTypes.createPolicy)return;var allow=/^(apis\\.google\\.com|va\\.vercel-scripts\\.com|challenges\\.cloudflare\\.com|([a-z0-9-]+\\.)+(firebaseio|googleapis)\\.com)$/i;var recaptcha=/^(www\\.google\\.com|www\\.gstatic\\.com)$/i;var badEnc=/%(?:2e|2f|5c)/i;var safeCss={'[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}':1,'[data-radix-scroll-area-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-scroll-area-viewport]::-webkit-scrollbar{display:none}':1};try{window.trustedTypes.createPolicy('default',{createHTML:function(s){if(typeof s==='string'&&(s===''||s==='<script><'+'/script>'||Object.prototype.hasOwnProperty.call(safeCss,s)))return s;throw new TypeError('Blocked raw HTML assignment')},createScript:function(){throw new TypeError('Blocked raw script creation')},createScriptURL:function(s){if(typeof s!=='string')throw new TypeError('Blocked untrusted script URL');var u=new URL(s,location.origin);var sameOrigin=(u.protocol==='https:'||u.protocol==='http:')&&u.origin===location.origin;var trustedHttps=u.protocol==='https:'&&u.port===''&&(allow.test(u.hostname)||(recaptcha.test(u.hostname)&&u.pathname.indexOf('/recaptcha/')===0&&!badEnc.test(u.pathname)));if(sameOrigin||trustedHttps)return s;throw new TypeError('Blocked untrusted script URL')}})}catch(e){}}();`
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
        />
      </head>
      <body className={`${plusJakarta.variable} ${bricolage.variable} ${caveat.variable} font-body antialiased`} suppressHydrationWarning>
        <FirebaseClientProvider>
          <LanguageProvider>
            <ThemeProvider>
              <AudioFXProvider>
                <SecurityProvider>
                  <MotionProvider>
                    <ProjectStoreProvider>
                      <AchievementProvider>
                      <RouteProgressBar />
                      <SplashScreen />
                      <ClientShell />
                      <div className="overflow-x-clip w-full">
                        <PageTransition>{children}</PageTransition>
                      </div>
                      <Toaster />
                      <Analytics />
                      <SpeedInsights />
                      </AchievementProvider>
                    </ProjectStoreProvider>
                  </MotionProvider>
                </SecurityProvider>
              </AudioFXProvider>
            </ThemeProvider>
          </LanguageProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
