import { jsonLdHtml } from '@/lib/json-ld';
/**
 * /about - Server Component dengan ISR (revalidate 300 detik / 5 menit).
 *
 * Data profil & perjalanan karir diambil di SERVER saat render, sehingga HTML awal
 * sudah lengkap dan terbaca oleh crawler Googlebot, media previewer, dan AI indexers.
 */

import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { About } from '@/components/sections/About';
import { Timeline } from '@/components/sections/Timeline';
import { Contact } from '@/components/sections/Contact';
import { Footer } from '@/components/layout/Footer';
import { ProjectStoreProvider } from '@/stores/ProjectStore';
import { fetchProfile, fetchExperiences } from '@/lib/server-firebase';
import { SITE_URL, OWNER_NAME, PERSON_ID, WEBSITE_ID, PHOTO_ID, OWNER_PHOTO, ownerOgImage } from '@/lib/seo';

const BASE_URL = SITE_URL;
const FULL_NAME = OWNER_NAME;

// ─── SEO Metadata ────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: 'Tentang Saya · Profil & Latar Belakang',
  description:
    'Kenali Nara Andra Tyaga (Andra) lebih dalam: perjalanan karir, latar belakang pendidikan di SMK Wikrama Bogor PPLG, keahlian teknis, dan filosofi rekayasa perangkat lunak modern.',
  keywords: [
    'tentang Nara Andra Tyaga',
    'profil Andra Tyaga',
    'biografi web developer',
    'SMK Wikrama Bogor PPLG',
    'latar belakang programmer',
    'developer Next.js Indonesia',
    'profil software engineer muda',
  ],
  alternates: {
    canonical: `${BASE_URL}/about`,
  },
  openGraph: {
    title: `Tentang Saya · Profil & Latar Belakang | ${FULL_NAME}`,
    description:
      'Kenali Nara Andra Tyaga (Andra) lebih dalam: perjalanan karir, pendidikan di SMK Wikrama Bogor PPLG, dan portofolio teknologi.',
    url: `${BASE_URL}/about`,
    type: 'profile',
    images: [ownerOgImage],
    locale: 'id_ID',
    siteName: `${FULL_NAME} Portfolio`,
  },
  twitter: {
    card: 'summary',
    title: `Tentang Saya · Profil & Latar Belakang | ${FULL_NAME}`,
    description:
      'Profil lengkap Nara Andra Tyaga: Web Developer, UI/UX Designer, dan siswa SMK Wikrama Bogor.',
    images: [{ url: OWNER_PHOTO.url, alt: FULL_NAME }],
  },
  other: {
    'geo.region': 'ID-JB',
    'geo.placename': 'Bogor, Jawa Barat, Indonesia',
  },
};

// ISR: revalidasi halaman di background setiap 5 menit
export const revalidate = 300;

export default async function AboutPage() {
  const [profile, initialExperiences] = await Promise.all([
    fetchProfile(),
    fetchExperiences(),
  ]);

  // Person and photo are defined once in the root layout; here they are referenced by @id.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${BASE_URL}/about#profilepage`,
    name: `Tentang ${FULL_NAME}`,
    url: `${BASE_URL}/about`,
    inLanguage: 'id-ID',
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      '@id': PERSON_ID,
      ...(profile?.aboutMeId ? { description: profile.aboutMeId } : {}),
    },
    primaryImageOfPage: { '@id': PHOTO_ID },
  };

  return (
    <ProjectStoreProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />
      <main className="min-h-screen bg-brand">
        <Navbar />
        <div className="pt-16">
          <About />
          <Timeline initialExperiences={initialExperiences} />
          <Contact />
        </div>
        <Footer />
      </main>
    </ProjectStoreProvider>
  );
}
