import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { TermsContent } from '@/components/site/legal';

const BASE_URL = 'https://www.naraandratyaga.my.id';
const FULL_NAME = 'Nara Andra Tyaga';

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan (Terms of Service)',
  description: `Syarat dan ketentuan penggunaan situs portofolio ${FULL_NAME}: aturan penggunaan konten, kekayaan intelektual, dan batasan tanggung jawab.`,
  alternates: {
    canonical: `${BASE_URL}/terms`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main id="main" className="min-h-screen bg-brand">
        <TermsContent />
      </main>
      <Footer />
    </>
  );
}
