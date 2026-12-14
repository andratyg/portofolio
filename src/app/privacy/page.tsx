import type { Metadata } from 'next';
import { ownerOgImage } from '@/lib/seo';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PrivacyContent } from '@/components/site/legal';

const BASE_URL = 'https://www.naraandratyaga.my.id';
const FULL_NAME = 'Nara Andra Tyaga';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi (Privacy Policy)',
  description: `Kebijakan Privasi resmi portofolio ${FULL_NAME}. Informasi mengenai pengumpulan, penggunaan, dan perlindungan data pengunjung situs.`,
  alternates: {
    canonical: `${BASE_URL}/privacy`,
  },
  openGraph: {
    title: `Kebijakan Privasi | ${FULL_NAME}`,
    url: `${BASE_URL}/privacy`,
    type: 'website',
    images: [ownerOgImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main id="main" className="min-h-screen bg-brand">
        <PrivacyContent />
      </main>
      <Footer />
    </>
  );
}
