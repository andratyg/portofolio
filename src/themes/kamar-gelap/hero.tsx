"use client";

import React from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useT } from '@/components/site/ui';
import { ZoomLink } from '@/components/site/zoom-link';
import { TONES, toneStyle } from '@/themes/kamar-gelap/ui';
import { resolveSafeCvUrl } from '@/lib/cv-storage';
import { resolveOwnerName, type ProfileData, type Project } from '@/lib/types';

/** The name, one letter at a time, each coming up like a print in the tray. */
function DevelopingName({ name }: { name: string }) {
  const words = name.split(' ').filter(Boolean);
  let index = 0;
  return (
    <h1
      aria-label={name}
      className="mt-4 text-[clamp(3rem,9vw,6.5rem)] font-extrabold leading-[0.9] tracking-[-0.05em]"
    >
      {words.map((word, w) => (
        <React.Fragment key={`${word}-${w}`}>
          {w === 1 && <br />}
          {w > 1 && ' '}
          <span aria-hidden="true" className={`inline-block whitespace-nowrap ${w > 0 ? 'text-brand-soft' : ''}`}>
            {Array.from(word).map((letter, l) => (
              <span
                key={l}
                className="dev-letter inline-block"
                style={{ '--i': index++, ...toneStyle(TONES[(w + l) % TONES.length]) } as React.CSSProperties}
              >
                {letter}
              </span>
            ))}
          </span>
        </React.Fragment>
      ))}
    </h1>
  );
}

/**
 * A strip of negatives sliding slowly behind the hero, one frame per project.
 * Decoration only: hidden from screen readers and stopped when motion is reduced.
 */
function FilmStrip({ images }: { images: string[] }) {
  const frames = images.length > 0 ? images : Array.from({ length: 6 }, () => '');
  const strip = [...frames, ...frames, ...frames, ...frames].slice(0, Math.max(12, frames.length * 2));
  const loop = [...strip, ...strip];
  return (
    <div
      aria-hidden="true"
      className="film-strip pointer-events-none absolute -left-10 -right-10 bottom-10 -rotate-3 border-y-[7px] border-dashed border-white/25 bg-brand-deep py-2 opacity-60 lg:bottom-16"
    >
      <div className="film-track flex w-max gap-2">
        {loop.map((src, i) => (
          <span
            key={i}
            style={toneStyle(TONES[i % TONES.length])}
            className="film-frame relative block h-20 w-28 shrink-0 overflow-hidden bg-[rgb(var(--accent)/0.25)] sm:h-24 sm:w-32"
          >
            {src && <Image src={src} alt="" fill loading="lazy" sizes="128px" className="object-cover object-top" />}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Ruang gelap hero: the name on the dark room's wall, and beside it one print
 * (the featured project) that slowly appears on the paper, grey first, then
 * in colour, like a photo in the developer tray. Behind them a strip of
 * negatives slides by, and the three room lights glow above the role.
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
  const cvUrl = resolveSafeCvUrl(profile?.cvUrl);

  const featured = featuredProject ?? projects.find((p) => p.featured) ?? projects[0] ?? null;
  const featuredTitle = featured
    ? language === 'id'
      ? featured.titleId || featured.titleEn
      : featured.titleEn || featured.titleId
    : '';
  const filmImages = projects.map((p) => p.imageUrl).filter((src): src is string => Boolean(src)).slice(0, 8);

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-brand pb-40 pt-28 text-white lg:pb-44"
    >
      <FilmStrip images={filmImages} />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <div className="enter enter-fade flex items-center gap-3">
            <span className="flex gap-1.5" aria-hidden="true">
              {TONES.map((tone, i) => (
                <span
                  key={tone}
                  style={{ ...toneStyle(tone), '--i': i } as React.CSSProperties}
                  className="room-lamp block h-3 w-3 rounded-full bg-[rgb(var(--accent))]"
                />
              ))}
            </span>
            {/* A fixed, true line: the role saved in admin says "Full-Stack", which AGENTS.md keeps out of the hero. */}
            <p className="text-lg font-semibold text-tray">{t('Siswa PPLG · SMK Wikrama Bogor', 'PPLG student · SMK Wikrama Bogor')}</p>
          </div>
          <DevelopingName name={name} />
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
              className="inline-flex min-h-[48px] items-center gap-2 rounded-md border-2 border-fixer/70 px-5 font-display text-base font-extrabold text-white transition-colors hover:border-fixer hover:bg-fixer hover:text-ink"
            >
              {t('Hubungi saya', 'Get in touch')}
            </a>
            {cvUrl && (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-md border-2 border-white/30 px-5 font-display text-base font-extrabold text-white transition-colors hover:border-white hover:bg-white/10"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                {t('Unduh CV', 'Download CV')}
              </a>
            )}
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
                {t('Karya unggulan', 'Featured work')}: <span className="font-semibold text-tray">{featuredTitle}</span>
              </span>
              <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
