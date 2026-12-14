import type { Metadata } from 'next';
import { ownerOgImage } from '@/lib/seo';
import { fetchPublicDataFromServer } from '@/lib/server-firebase';
import { ResumeView } from '@/components/resume/ResumeView';

const BASE_URL = 'https://www.naraandratyaga.my.id';
const FULL_NAME = 'Nara Andra Tyaga';

export const revalidate = 60; // Revalidate every minute

export const metadata: Metadata = {
  title: 'Curriculum Vitae / Resume ATS',
  description:
    'Curriculum Vitae & Resume profesional Nara Andra Tyaga dalam format web interaktif dan siap cetak standar ATS untuk rekruter dan hiring manager.',
  keywords: [
    'CV Nara Andra Tyaga',
    'Resume ATS Nara Andra Tyaga',
    'Frontend Developer Resume',
    'Fullstack Engineer CV',
    'Wikrama PPLG resume',
  ],
  alternates: {
    canonical: `${BASE_URL}/resume`,
  },
  openGraph: {
    title: `Curriculum Vitae / Resume ATS | ${FULL_NAME}`,
    description:
      'Lihat resume profesional Nara Andra Tyaga dalam format interaktif ramah ATS dan siap ekspor PDF.',
    url: `${BASE_URL}/resume`,
    images: [ownerOgImage],
    type: 'profile',
  },
};

export default async function ResumePage() {
  const publicData = await fetchPublicDataFromServer();

  return (
    <main id="main" className="min-h-screen bg-brand print:bg-white">
      <ResumeView
        profile={publicData.profile}
        projects={publicData.projects}
        certificates={publicData.certificates}
        experiences={publicData.experiences}
        techSkills={publicData.techSkills}
      />
    </main>
  );
}
