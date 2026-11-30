import type { Metadata } from 'next';
import { MissingPage } from '@/components/site/missing';

export const metadata: Metadata = {
  title: '404 - Halaman Tidak Ditemukan | Nara Andra Tyaga',
  description: 'Halaman yang Anda tuju tidak ditemukan atau telah dipindahkan.',
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function NotFound() {
  return <MissingPage />;
}
