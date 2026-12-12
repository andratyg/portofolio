import type { Metadata } from 'next';
import { ThemeHomePage } from '@/themes/home-page';
import { DEFAULT_THEME } from '@/themes/registry';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
    types: { 'application/rss+xml': '/feed.xml' },
  },
};

// ISR: revalidasi halaman di background setiap 5 menit (dengan on-demand revalidation instan)
export const revalidate = 300;

/** The default theme. Visitors who picked another theme get /tema/[id] here instead (see middleware). */
export default function Home() {
  return <ThemeHomePage theme={DEFAULT_THEME} />;
}
