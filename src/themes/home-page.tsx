import { jsonLdHtml } from '@/lib/json-ld';
import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import { ProjectStoreProvider } from '@/stores/ProjectStore';
import { getHomeData, homeJsonLd } from '@/lib/home-data';
import type { ProfileData, Project } from '@/lib/types';
import { MejaHome } from './meja/Home';
import type { ThemeId } from './registry';

export interface ThemeHomeProps {
  featuredProject: Project | null;
  initialProfile?: ProfileData;
}

// The default theme is imported directly since it is the real `/` page. Other
// themes are added here with next/dynamic as they are built, so each one is its
// own chunk and a visitor only downloads the theme they see.
const HOMES: Partial<Record<ThemeId, ComponentType<ThemeHomeProps>>> = {
  meja: MejaHome,
  malam: dynamic(() => import('./malam/Home')),
  kaset: dynamic(() => import('./kaset/Home')),
  'kamar-gelap': dynamic(() => import('./kamar-gelap/DarkroomHome').then((m) => m.DarkroomHome)),
};

/** The homepage for one theme, with the data and structured data every theme shares. */
export async function ThemeHomePage({ theme }: { theme: ThemeId }) {
  const { featuredProject, initialProfile } = await getHomeData();
  const Home = HOMES[theme] ?? MejaHome;

  return (
    <ProjectStoreProvider initialProfile={initialProfile}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(homeJsonLd) }} />
      <Home featuredProject={featuredProject} initialProfile={initialProfile || undefined} />
    </ProjectStoreProvider>
  );
}
