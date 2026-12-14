import { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { DossierInteractiveDeck } from '@/components/dossier/DossierInteractiveDeck';
import { ProjectStoreProvider } from '@/stores/ProjectStore';

export const metadata: Metadata = {
  title: 'Tactical Dossier Archive',
  // Old experiment, not linked from the site or listed in the sitemap.
  robots: { index: false, follow: true },
  alternates: { canonical: 'https://www.naraandratyaga.my.id/dossier' },
  description: 'Berkas map investigasi interaktif dan rekam jejak portofolio Nara Andra Tyaga bergaya taktis dokumen fisik bertumpuk (dossier archive).',
  openGraph: {
    title: "Tactical Dossier Archive | Nara Andra Tyaga",
    description: 'Interactive physical dossier portfolio featuring tactile case files, verified credentials, and field notes.',
    url: 'https://www.naraandratyaga.my.id/dossier',
  },
};

export default function DossierPage() {
  return (
    <ProjectStoreProvider>
      <main className="min-h-screen bg-[#121316] text-[#f4efe6] selection:bg-red-600 selection:text-white">
        <Navbar />

        <div className="pt-16 sm:pt-20">
          <DossierInteractiveDeck initialFolderId="about" defaultMode="deck" />
        </div>

        <Footer />
      </main>
    </ProjectStoreProvider>
  );
}
