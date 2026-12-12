"use client";

import React from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useT } from '@/components/site/ui';
import { ZoomLink } from '@/components/site/zoom-link';
import { resolveOwnerName, type ProfileData, type Project } from '@/lib/types';

/**
 * Ruang gelap hero: the name on the dark room's wall, and beside it one print
 * (the featured project) that slowly appears on the paper, grey first, then
 * in colour, like a photo in the developer tray.
 */
export function DarkroomHero({
  featuredProject,
  initialProfile,
}: {
  featuredProject: Project | null;
  initialProfile?: ProfileData;
}) {
  const t = useT();
  const { language } = useLanguage();
  const { profile: storeProfile, projects } = useProjectStore();
  const profile = storeProfile ?? initialProfile;
  const name = resolveOwnerName(profile?.name);
  const about = language === 'id' ? profile?.aboutMeId : profile?.aboutMeEn;

  const featured = featuredProject ?? projects.find((p) => p.featured) ?? projects[0] ?? null;
  const featuredTitle = featured
    ? language === 'id'
      ? featured.titleId || featured.titleEn
      : featured.titleEn || featured.titleId
    : '';
  const [first, ...rest] = name.split(' ');

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-brand pb-16 pt-28 text-white"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          {/* A fixed, true line: the role saved in admin says "Full-Stack", which AGENTS.md keeps out of the hero. */}
          <p className="enter enter-fade text-lg font-semibold text-pop">{t('Siswa PPLG · SMK Wikrama Bogor', 'PPLG student · SMK Wikrama Bogor')}</p>
          <h1 className="enter enter-nudge mt-4 text-[clamp(3rem,9vw,6.5rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">
            {first}
            {rest.length > 0 && (
              <>
                <br />
                <span className="text-brand-soft">{rest.join(' ')}</span>
              </>
            )}
          </h1>
          {about && <p style={{ '--d': '0.15s' } as React.CSSProperties} className="enter enter-fade mt-7 max-w-lg text-lg text-brand-soft">{about}</p>}
          <div style={{ '--d': '0.25s' } as React.CSSProperties} className="enter enter-fade mt-9 flex flex-wrap gap-3">
            <a
              href="#portfolio"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-pop px-5 font-display text-base font-extrabold text-ink transition-transform hover:-translate-y-0.5"
            >
              {t('Lihat karya', 'See the work')}
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-md border-2 border-white/40 px-5 font-display text-base font-extrabold text-white transition-colors hover:border-white"
            >
              {t('Hubungi saya', 'Get in touch')}
            </a>
          </div>
        </div>

        {featured && (
          <figure className="min-w-0 lg:col-span-6">
            <ZoomLink
              href={`/projects/${featured.id}`}
              image={featured.imageUrl}
              aria-label={t(`Buka karya ${featuredTitle}`, `Open ${featuredTitle}`)}
              data-zoom-source
              className="print-lift block rotate-[-1.5deg] bg-sheet p-3 pb-12 sm:p-4 sm:pb-14"
            >
              <span className="emerge relative block aspect-[4/3] overflow-hidden bg-brand-deep">
                {featured.imageUrl ? (
                  <Image
                    src={featured.imageUrl}
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 1024px) 92vw, 560px"
                    className="object-cover object-top"
                  />
                ) : (
                  <span className="absolute inset-0 grid place-items-center font-display text-6xl font-extrabold text-white/30">
                    {featuredTitle.slice(0, 2)}
                  </span>
                )}
              </span>
            </ZoomLink>
            <figcaption className="mt-5 flex items-center justify-between gap-4 text-brand-soft">
              <span>
                {t('Karya unggulan', 'Featured work')}: <span className="font-semibold text-white">{featuredTitle}</span>
              </span>
              <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
