import type { ComponentType } from 'react';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/common/JsonLd';
import { ProjectStoreProvider } from '@/stores/ProjectStore';
import { getHomeData, homeJsonLd } from '@/lib/home-data';
import type { ProfileData, Project } from '@/lib/types';

export interface ThemeHomeProps {
  featuredProject: Project | null;
  initialProfile?: ProfileData;
}

/** Every theme is the same homepage to a search engine, so they share one canonical. */
export const homeMetadata: Metadata = {
  alternates: {
    canonical: '/',
    types: { 'application/rss+xml': '/feed.xml' },
  },
};

/**
 * The homepage for one theme, with the data and structured data every theme shares.
 *
 * Each theme has its own page file that passes in its `Home`, and this file must not
 * import any of them: Next.js makes a visitor download every client component that a
 * page's server files import, even through next/dynamic, so one shared list of themes
 * means everyone downloads all of them.
 */
export async function ThemeHomePage({ Home }: { Home: ComponentType<ThemeHomeProps> }) {
  const { featuredProject, initialProfile } = await getHomeData();

  return (
    <ProjectStoreProvider initialProfile={initialProfile}>
      <JsonLd data={homeJsonLd} />
      <Home featuredProject={featuredProject} initialProfile={initialProfile || undefined} />
    </ProjectStoreProvider>
  );
}
