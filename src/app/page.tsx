import type { Metadata } from 'next';
import { ProjectStoreProvider } from '@/stores/ProjectStore';
import { fetchProfile } from '@/lib/server-firebase';
import { HomePage } from '@/components/layout/HomePage';
import { SITE_URL, OWNER_NAME, PERSON_ID, WEBSITE_ID, PHOTO_ID } from '@/lib/seo';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
    types: { 'application/rss+xml': '/feed.xml' },
  },
};

// Fetch featured project for LCP optimization: tight timeout to not block render
async function getFeaturedProject() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 800); // 800ms max timeout to not penalize SSR LCP
    const res = await fetch(
      'https://firestore.googleapis.com/v1/projects/studio-6743233958-ba96d/databases/(default)/documents/projects',
      { next: { revalidate: 3600 }, signal: controller.signal }
    );
    clearTimeout(timeoutId);
    if (!res.ok) return null;
    const data = await res.json();
    let doc = data.documents?.find((doc: any) => doc.fields?.featured?.booleanValue === true);
    if (!doc && data.documents?.length > 0) {
      doc = data.documents[0]; // Fallback to first project
    }
    if (!doc) return null;
    
    const id = doc.name ? doc.name.split('/').pop() : '';
    return {
      id: id || '',
      imageUrl: doc.fields?.imageUrl?.stringValue || '',
      titleId: doc.fields?.titleId?.stringValue || '',
      titleEn: doc.fields?.titleEn?.stringValue || '',
      shortDescriptionId: doc.fields?.shortDescriptionId?.stringValue || '',
      shortDescriptionEn: doc.fields?.shortDescriptionEn?.stringValue || '',
      fullDescriptionId: doc.fields?.fullDescriptionId?.stringValue || '',
      fullDescriptionEn: doc.fields?.fullDescriptionEn?.stringValue || '',
      type: doc.fields?.type?.stringValue || 'web',
      technologies: doc.fields?.technologies?.arrayValue?.values?.map((v: any) => v.stringValue) || [],
      demoUrl: doc.fields?.demoUrl?.stringValue || '',
      githubUrl: doc.fields?.githubUrl?.stringValue || '',
      impactStats: doc.fields?.impactStats?.stringValue || '',
      featured: doc.fields?.featured?.booleanValue ?? true,
    } as any;
  } catch (error) {
    return null;
  }
}

// ISR: revalidasi halaman di background setiap 5 menit (dengan on-demand revalidation instan)
export const revalidate = 300;

export default async function Home() {
  const [featuredProject, initialProfile] = await Promise.all([
    getFeaturedProject(),
    fetchProfile(),
  ]);

  // The Person and WebSite nodes live in the root layout; this page says it is
  // the profile of that person and that the portrait is its main image.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${SITE_URL}/#profilepage`,
    url: SITE_URL,
    name: `${OWNER_NAME} | Web Developer · SMK Wikrama Bogor`,
    inLanguage: 'id-ID',
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': PERSON_ID },
    about: { '@id': PERSON_ID },
    primaryImageOfPage: { '@id': PHOTO_ID },
    image: { '@id': PHOTO_ID },
  };

  return (
    <ProjectStoreProvider initialProfile={initialProfile}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePage featuredProject={featuredProject} initialProfile={initialProfile || undefined} />
    </ProjectStoreProvider>
  );
}
