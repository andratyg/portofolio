"use client";

import React from 'react';
import Link from 'next/link';
import { Github, Instagram, Linkedin } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { TikTokIcon } from '@/components/icons/TikTokIcon';
import { AngkotSide } from '@/components/site/Angkot';
import { useT } from '@/components/site/ui';

export const Footer = () => {
  const t = useT();
  const { profile } = useProjectStore();

  const pages = [
    { href: '/projects', label: t('Karya', 'Work') },
    { href: '/experience', label: t('Rute', 'Route') },
    { href: '/certificates', label: t('Sertifikat', 'Certificates') },
    { href: '/blog', label: 'Blog' },
    { href: '/resume', label: 'CV' },
    { href: '/contact', label: t('Kontak', 'Contact') },
  ];

  const socials = [
    { href: profile.github, label: 'GitHub', icon: Github },
    { href: profile.linkedin, label: 'LinkedIn', icon: Linkedin },
    { href: profile.instagram, label: 'Instagram', icon: Instagram },
    { href: profile.tiktok, label: 'TikTok', icon: TikTokIcon },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="border-t-2 border-ink bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="font-display text-[clamp(3rem,9vw,6rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">
              Nara<span className="text-trayek">.</span>
            </p>
            <p className="mt-4 max-w-sm text-paper/75">
              {t(
                'Mampir juga ke buku tamu. Tulis pesan singkat, apa saja.',
                'Stop by the guestbook too. Leave a short note, anything.',
              )}
            </p>
            <Link
              href="/guestbook"
              className="mt-5 inline-flex min-h-[48px] items-center rounded-md border-2 border-paper bg-trayek px-5 font-display font-extrabold text-ink shadow-[4px_4px_0_rgb(var(--paper))] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              {t('Buka buku tamu', 'Open the guestbook')}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <nav aria-label={t('Halaman', 'Pages')}>
              <h2 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-trayek">
                {t('Halaman', 'Pages')}
              </h2>
              <ul className="mt-3">
                {pages.map((page) => (
                  <li key={page.href}>
                    <Link
                      href={page.href}
                      className="inline-flex min-h-[44px] items-center font-display font-bold text-paper/85 hover:text-trayek"
                    >
                      {page.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {socials.length > 0 && (
              <div>
                <h2 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-trayek">
                  {t('Di tempat lain', 'Elsewhere')}
                </h2>
                <ul className="mt-3">
                  {socials.map(({ href, label, icon: Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 font-display font-bold text-paper/85 hover:text-trayek"
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t-2 border-paper/15 pt-6 text-sm text-paper/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Nara Andra Tyaga. {t('Dibuat di Bogor.', 'Made in Bogor.')}</p>
          <div className="flex items-center gap-3">
            <Link href="/privacy" className="inline-flex min-h-[44px] items-center hover:text-trayek">
              {t('Privasi', 'Privacy')}
            </Link>
            <Link href="/terms" className="inline-flex min-h-[44px] items-center hover:text-trayek">
              {t('Syarat', 'Terms')}
            </Link>
            <AngkotSide className="ml-2 h-7 w-auto" />
          </div>
        </div>
      </div>
    </footer>
  );
};
