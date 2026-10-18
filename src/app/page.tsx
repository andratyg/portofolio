import { ProjectStoreProvider } from '@/stores/ProjectStore';
import { fetchProfile } from '@/lib/server-firebase';
import { ThemeAdaptiveHome } from '@/components/layout/ThemeAdaptiveHome';

// Fetch featured project for LCP optimization — with tight timeout to not block render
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

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        name: 'Nara Andra Tyaga',
        jobTitle: 'Full-Stack Developer & UI/UX Designer',
        url: 'https://www.naraandratyaga.my.id',
        sameAs: [
          'https://linkedin.com/in/nara-andra-tyaga',
          'https://github.com/andratyg',
          'https://instagram.com/nara.dev'
        ]
      },
      {
        '@type': 'WebSite',
        name: 'Nara Andra Tyaga - Portfolio',
        url: 'https://www.naraandratyaga.my.id'
      }
    ]
  };

  return (
    <ProjectStoreProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ThemeAdaptiveHome
        featuredProject={featuredProject}
        initialProfile={initialProfile || undefined}
      />
    </ProjectStoreProvider>
  );
}
