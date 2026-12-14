import type { Metadata } from 'next';
import { ownerOgImage } from '@/lib/seo';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GuestbookClient } from '@/components/guestbook/GuestbookClient';
import { fetchGuestbookEntries } from '@/lib/server-firebase';

const BASE_URL = 'https://www.naraandratyaga.my.id';
const FULL_NAME = 'Nara Andra Tyaga';

export const revalidate = 60; // Revalidate every minute

export const metadata: Metadata = {
  title: 'Buku Tamu Digital',
  description:
    'Buku tamu digital interaktif portofolio Nara Andra Tyaga. Tinggalkan kesan, rekomendasi, atau sapaan Anda saat mengunjungi portofolio kami.',
  keywords: [
    'buku tamu Nara Andra Tyaga',
    'guestbook developer',
    'live guestbook portofolio',
    'pesan pengunjung',
  ],
  alternates: {
    canonical: `${BASE_URL}/guestbook`,
  },
  openGraph: {
    title: `Buku Tamu Digital | ${FULL_NAME}`,
    description:
      'Tinggalkan jejak, kesan, atau sapaan Anda di Buku Tamu Digital interaktif portofolio Nara Andra Tyaga.',
    url: `${BASE_URL}/guestbook`,
    images: [ownerOgImage],
    type: 'website',
  },
};

export default async function GuestbookPage() {
  const initialEntries = await fetchGuestbookEntries();

  return (
    <>
      <Navbar />
      <main id="main" className="min-h-screen bg-brand">
        <GuestbookClient initialEntries={initialEntries} />
      </main>
      <Footer />
    </>
  );
}
