import { jsonLdHtml } from '@/lib/json-ld';
/**
 * /certificates/[id]: one page per certificate added in /admin, so each one can
 * show up in Google on its own (title, issuer, year, scan) instead of only as
 * a line inside the /certificates list.
 */

import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ProjectStoreProvider } from '@/stores/ProjectStore';
import { CertificateDetailClient } from '@/components/features/CertificateDetailClient';
import { fetchCertificateById, fetchCertificates } from '@/lib/server-firebase';
import {
  certificateDescription,
  certificatePath,
  certificateTitle,
  certificateYear,
  isHttpUrl,
} from '@/lib/certificate';
import { OWNER_NAME, PERSON_ID, SITE_URL, WEBSITE_ID } from '@/lib/seo';
import type { Certificate } from '@/lib/types';

interface PageProps {
  params: Promise<{ id: string }>;
}

// generateMetadata and the page both need the certificate; read it once per request.
const getCertificate = cache(fetchCertificateById);

export const revalidate = 300;

// An empty list still opts the route into ISR: each certificate is rendered on its
// first visit and then served from cache. Without it Next renders on every request.
export function generateStaticParams() {
  return [];
}

function summarize(cert: Certificate) {
  const title = certificateTitle(cert, 'id') || 'Sertifikat';
  const issuer = cert.issuer?.trim();
  const year = certificateYear(cert.year);
  const url = `${SITE_URL}${certificatePath(cert)}`;
  // Names the owner, the certificate and the issuer: what people type when they look it up.
  const description = `Sertifikat ${title}${issuer ? ` dari ${issuer}` : ''}${year ? ` (${year})` : ''} milik ${OWNER_NAME}, siswa PPLG SMK Wikrama Bogor.`;
  const image = isHttpUrl(cert.imageUrl) ? cert.imageUrl.trim() : undefined;
  return { title, issuer, year, url, description, image };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const cert = await getCertificate(id);
  if (!cert) {
    return { title: 'Sertifikat Tidak Ditemukan', robots: { index: false, follow: true } };
  }

  const { title, issuer, url, description, image } = summarize(cert);
  const pageTitle = issuer ? `${title} · ${issuer}` : title;
  const ogImage =
    image ??
    `${SITE_URL}/api/og?title=${encodeURIComponent(title)}&type=certificates&desc=${encodeURIComponent(description.slice(0, 140))}`;

  return {
    title: pageTitle,
    description,
    keywords: [title, issuer, `sertifikat ${OWNER_NAME}`, OWNER_NAME].filter(Boolean) as string[],
    alternates: { canonical: url },
    openGraph: {
      title: `${pageTitle} | ${OWNER_NAME}`,
      description,
      url,
      type: 'article',
      images: [{ url: ogImage, alt: `Sertifikat ${title} milik ${OWNER_NAME}` }],
      locale: 'id_ID',
      siteName: OWNER_NAME,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${pageTitle} | ${OWNER_NAME}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function CertificateDetailPage({ params }: PageProps) {
  const { id } = await params;
  const [cert, all] = await Promise.all([getCertificate(id), fetchCertificates()]);
  if (!cert) notFound();

  const { title, issuer, year, url, description, image } = summarize(cert);
  const credentialId = `${url}#credential`;

  // Same issuer first, then the newest, so the links stay related.
  const others = all
    .filter((c) => c.id !== cert.id)
    .sort(
      (a, b) =>
        Number((b.issuer?.trim() || '') === issuer) - Number((a.issuer?.trim() || '') === issuer) ||
        Number(certificateYear(b.year)) - Number(certificateYear(a.year)),
    )
    .slice(0, 4);

  // The credential hangs off the same Person @id as the rest of the site, so Google
  // files it under Nara Andra Tyaga rather than as a loose document.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: issuer ? `${title} · ${issuer}` : title,
        description,
        inLanguage: 'id-ID',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': PERSON_ID },
        mainEntity: { '@id': credentialId },
        ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: image } } : {}),
      },
      {
        '@type': 'EducationalOccupationalCredential',
        '@id': credentialId,
        name: title,
        description: certificateDescription(cert, 'id') || description,
        credentialCategory: 'certificate',
        ...(issuer ? { recognizedBy: { '@type': 'Organization', name: issuer } } : {}),
        ...(year ? { dateCreated: year } : {}),
        ...(cert.validUntil?.trim() ? { validUntil: cert.validUntil.trim() } : {}),
        ...(image ? { image } : {}),
        url,
        ...(isHttpUrl(cert.credentialUrl) ? { sameAs: cert.credentialUrl.trim() } : {}),
      },
      { '@id': PERSON_ID, hasCredential: { '@id': credentialId } },
    ],
  };

  return (
    <ProjectStoreProvider>
      {/* "<" is escaped so text typed in /admin cannot close the script tag. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />
      <main id="main" className="min-h-screen bg-brand">
        <Navbar />
        <CertificateDetailClient cert={cert} others={others} />
        <Footer />
      </main>
    </ProjectStoreProvider>
  );
}
