import { jsonLdHtml } from '@/lib/json-ld';
/**
 * /certificates - Server Component dengan ISR (revalidate 300 detik / 5 menit).
 *
 * Data sertifikat diambil di SERVER saat render, sehingga HTML awal sudah berisi
 * daftar lengkap sertifikat (terlihat oleh crawler, Googlebot, dan AI indexers.
 */

import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { Certificates } from '@/components/sections/Certificates';
import { Contact } from '@/components/sections/Contact';
import { ProjectStoreProvider } from '@/stores/ProjectStore';
import { fetchCertificates } from '@/lib/server-firebase';
import { Footer } from '@/components/layout/Footer';
import { Certificate } from '@/lib/types';
import { certificatePath, certificateTitle, certificateYear, isHttpUrl } from '@/lib/certificate';

const BASE_URL = 'https://www.naraandratyaga.my.id';
const FULL_NAME = 'Nara Andra Tyaga';
const OG_IMAGE = `${BASE_URL}/api/og?title=${encodeURIComponent('Sertifikasi & Kredensial')}&type=certificates&desc=${encodeURIComponent('Koleksi sertifikat resmi dan kredensial kompetensi teknologi Nara Andra Tyaga dari platform kredibel.')}`;

// ─── SEO Metadata ────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: 'Sertifikat & Pencapaian',
  description:
    'Koleksi lengkap sertifikat dan pencapaian resmi Nara Andra Tyaga di bidang web development, cloud computing, UI/UX design, dan teknologi dari Dicoding, Google, AWS, dan platform terpercaya lainnya.',
  keywords: [
    'sertifikat Nara Andra Tyaga',
    'sertifikasi web developer',
    'Dicoding certificate',
    'Google developer certification',
    'AWS cloud certificate',
    'pencapaian developer Indonesia',
    'portfolio sertifikat PPLG',
    'credential verification',
  ],
  alternates: {
    canonical: `${BASE_URL}/certificates`,
  },
  openGraph: {
    title: `Sertifikat & Pencapaian | ${FULL_NAME}`,
    description:
      'Lihat koleksi sertifikat dan pencapaian resmi Nara Andra Tyaga dalam web development, cloud computing, UI/UX, dan teknologi modern.',
    url: `${BASE_URL}/certificates`,
    type: 'profile',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: `Sertifikat & Pencapaian ${FULL_NAME}`,
      },
    ],
    locale: 'id_ID',
    siteName: `${FULL_NAME} Portfolio`,
  },
  twitter: {
    card: 'summary_large_image',
    title: `Sertifikat & Pencapaian | ${FULL_NAME}`,
    description:
      'Koleksi sertifikat resmi Nara Andra Tyaga: Dicoding, Google, AWS, dan lembaga teknologi terpercaya.',
    images: [OG_IMAGE],
  },
  other: {
    'geo.region': 'ID-JB',
    'geo.placename': 'Bogor, Jawa Barat, Indonesia',
  },
};

// ISR: revalidasi halaman di background setiap 5 menit.
export const revalidate = 300;

// ─── JSON-LD Generator ───────────────────────────────────────────────────────
function generateCertificatesJsonLd(certificates: Certificate[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Sertifikat & Pencapaian ${FULL_NAME}`,
    description: 'Koleksi lengkap sertifikat dan kredensial profesional yang telah divalidasi.',
    url: `${BASE_URL}/certificates`,
    numberOfItems: certificates.length,
    itemListElement: certificates.map((c, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'EducationalOccupationalCredential',
        // Same @id as the certificate's own page, so both describe one credential.
        '@id': `${BASE_URL}${certificatePath(c)}#credential`,
        name: certificateTitle(c, 'id'),
        description: c.shortDescriptionId || c.shortDescriptionEn || undefined,
        credentialCategory: 'certificate',
        recognizedBy: {
          '@type': 'Organization',
          name: c.issuer?.trim(),
        },
        dateCreated: certificateYear(c.year) || undefined,
        validUntil: c.validUntil || undefined,
        url: `${BASE_URL}${certificatePath(c)}`,
        sameAs: isHttpUrl(c.credentialUrl) ? c.credentialUrl.trim() : undefined,
        image: c.imageUrl || undefined,
      },
    })),
  };
}

// ─── Page Component ──────────────────────────────────────────────────────────
export default async function CertificatesPage() {
  const initialCertificates = await fetchCertificates();
  const jsonLd = generateCertificatesJsonLd(initialCertificates);

  return (
    <ProjectStoreProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />
      <main className="min-h-screen bg-brand">
        <Navbar />
        <div className="pt-16">
          <Certificates initialCertificates={initialCertificates} />
          <Contact />
        </div>
        <Footer />
      </main>
    </ProjectStoreProvider>
  );
}
