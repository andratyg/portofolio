"use client";

import React from 'react';
import Link from 'next/link';
import { PageCanvas, PageHeader, sheet } from '@/components/site/page';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

type Section = { title: string; body: React.ReactNode };

const UPDATED = { id: '30 November 2026', en: '30 November 2026' };
const linkClass = 'font-bold text-brand underline decoration-2 underline-offset-2';

/** A legal page: numbered sections on sheets of paper, under the page title. */
function LegalPage({ number, label, title, sections }: { number: string; label: string; title: string; sections: Section[] }) {
  const t = useT();
  return (
    <PageCanvas>
      <PageHeader number={number} label={label} title={title}>
        <p className="mt-5 font-code text-sm text-brand-soft">
          {t('Terakhir diperbarui:', 'Last updated:')} {t(UPDATED.id, UPDATED.en)}
        </p>
      </PageHeader>
      <ol className="mx-auto mt-12 max-w-3xl space-y-5 px-4 sm:px-6">
        {sections.map((section, i) => (
          <li key={section.title} className={cn(sheet, 'p-6 sm:p-8')}>
            <h2 className="flex items-baseline gap-3 font-display text-xl font-extrabold sm:text-2xl">
              <span className="font-code text-sm font-bold text-brand">{String(i + 1).padStart(2, '0')}</span>
              {section.title}
            </h2>
            <div className="mt-3 space-y-3 leading-relaxed text-ink-muted">{section.body}</div>
          </li>
        ))}
      </ol>
    </PageCanvas>
  );
}

export function PrivacyContent() {
  const t = useT();
  const sections: Section[] = [
    {
      title: t('Yang dikumpulkan', 'What is collected'),
      body: (
        <>
          <p>
            {t(
              'Hanya yang kamu kirim sendiri: nama, email, dan isi pesan lewat formulir kontak, serta nama dan catatan lewat buku tamu. Catatan buku tamu tampil untuk umum; pesan kontak hanya bisa dibaca saya.',
              'Only what you send yourself: your name, email and message through the contact form, and your name and note through the guestbook. Guestbook notes are public; contact messages can only be read by me.',
            )}
          </p>
          <p>
            {t(
              'Alamat IP dipakai sebentar di memori server untuk membatasi kiriman spam, lalu tidak disimpan.',
              'Your IP address is held briefly in server memory to limit spam, and is not stored.',
            )}
          </p>
        </>
      ),
    },
    {
      title: t('Analitik', 'Analytics'),
      body: (
        <p>
          {t(
            'Situs ini memakai Vercel Analytics dan Speed Insights untuk menghitung kunjungan dan mengukur kecepatan halaman. Keduanya tidak memakai cookie dan tidak mengenali siapa kamu.',
            'The site uses Vercel Analytics and Speed Insights to count visits and measure page speed. Neither uses cookies or identifies who you are.',
          )}
        </p>
      ),
    },
    {
      title: t('Yang disimpan di browsermu', 'What is stored in your browser'),
      body: (
        <ul className="list-disc space-y-1 pl-5">
          <li>{t('Pilihan bahasa (ID atau EN) dan suara klik nyala atau mati, di localStorage.', 'Your language (ID or EN) and whether click sounds are on, in localStorage.')}</li>
          <li>{t('Tanda bahwa intro "nara.fig" sudah diputar, di sessionStorage, dan hilang saat tab ditutup.', 'A flag that the "nara.fig" intro already played, in sessionStorage, cleared when the tab closes.')}</li>
        </ul>
      ),
    },
    {
      title: t('Layanan pihak lain', 'Other services'),
      body: (
        <p>
          {t(
            'Pemutar lagu Spotify baru dimuat setelah kamu menekan tombol putar. Sejak saat itu Spotify memakai aturannya sendiri, termasuk cookie miliknya. Tautan ke GitHub, LinkedIn, Instagram, TikTok, dan demo proyek juga mengikuti aturan situs masing-masing.',
            'The Spotify player only loads after you press play. From then on Spotify follows its own policy, including its own cookies. Links to GitHub, LinkedIn, Instagram, TikTok and project demos follow those sites’ policies.',
          )}
        </p>
      ),
    },
    {
      title: t('Hakmu', 'Your rights'),
      body: (
        <p>
          {t('Kamu bisa minta pesan atau catatanmu dihapus kapan saja. Kabari saya lewat ', 'You can ask for your message or note to be removed at any time. Tell me through the ')}
          <Link href="/contact" className={linkClass}>
            {t('halaman kontak', 'contact page')}
          </Link>
          .
        </p>
      ),
    },
  ];
  return <LegalPage number="08" label={t('Privasi', 'Privacy')} title={t('Kebijakan privasi', 'Privacy policy')} sections={sections} />;
}

export function TermsContent() {
  const t = useT();
  const sections: Section[] = [
    {
      title: t('Menerima syarat ini', 'Accepting these terms'),
      body: (
        <p>
          {t(
            'Dengan memakai situs portofolio Nara Andra Tyaga, kamu dianggap sudah membaca dan setuju dengan syarat di halaman ini.',
            "By using Nara Andra Tyaga's portfolio site, you are taken to have read and agreed to the terms on this page.",
          )}
        </p>
      ),
    },
    {
      title: t('Karya dan konten', 'Work and content'),
      body: (
        <p>
          {t(
            'Desain, kode, artikel, teks, dan studi kasus di situs ini milik Nara Andra Tyaga kecuali disebutkan lain. Kamu boleh membagikan tautannya, tapi jangan menyalin atau menerbitkan ulang isinya tanpa izin tertulis.',
            'The design, code, articles, text and case studies on this site belong to Nara Andra Tyaga unless stated otherwise. You are welcome to share links, but do not copy or republish the content without written permission.',
          )}
        </p>
      ),
    },
    {
      title: t('Buku tamu', 'Guestbook'),
      body: (
        <p>
          {t(
            'Catatan di buku tamu tampil untuk umum. Catatan yang kasar, berisi spam, atau mengganggu orang lain bisa dihapus tanpa pemberitahuan.',
            'Guestbook notes are public. Notes that are rude, spam, or harass others may be removed without notice.',
          )}
        </p>
      ),
    },
    {
      title: t('Tautan ke situs lain', 'Links to other sites'),
      body: (
        <p>
          {t(
            'Situs ini menautkan ke demo proyek, media sosial, dan Spotify. Isi dan aturan situs-situs itu di luar tanggung jawab saya.',
            'This site links to project demos, social media and Spotify. The content and policies of those sites are outside my responsibility.',
          )}
        </p>
      ),
    },
    {
      title: t('Tanpa jaminan', 'No warranty'),
      body: (
        <p>
          {t(
            'Situs ini disediakan apa adanya. Saya berusaha menjaga informasinya benar dan terbaru, tapi tidak bisa menjamin bebas dari kesalahan. Baca juga ',
            'This site is provided as is. I try to keep the information accurate and current, but cannot promise it is free of mistakes. See also the ',
          )}
          <Link href="/privacy" className={linkClass}>
            {t('kebijakan privasi', 'privacy policy')}
          </Link>
          .
        </p>
      ),
    },
  ];
  return <LegalPage number="09" label={t('Syarat', 'Terms')} title={t('Syarat dan ketentuan', 'Terms of use')} sections={sections} />;
}
