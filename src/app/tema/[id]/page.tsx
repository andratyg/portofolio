import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ThemeHomePage } from '@/themes/home-page';
import { DEFAULT_THEME, READY_THEME_IDS, type ThemeId } from '@/themes/registry';

/*
 * The homepage in a theme other than the default. Only reached through the
 * middleware's rewrite of `/`, so the browser shows `/` and this page shares its
 * canonical. Opening /tema/<id> directly is redirected to `/` by the middleware.
 */

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
    types: { 'application/rss+xml': '/feed.xml' },
  },
};

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return READY_THEME_IDS.filter((id) => id !== DEFAULT_THEME).map((id) => ({ id }));
}

export default async function ThemedHome({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id === DEFAULT_THEME || !READY_THEME_IDS.includes(id as ThemeId)) notFound();
  return <ThemeHomePage theme={id as ThemeId} />;
}
