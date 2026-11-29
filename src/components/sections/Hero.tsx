"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, FileText } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { AngkotSide } from '@/components/site/Angkot';
import { inkButton, useT } from '@/components/site/ui';
import { resolveOwnerName, type ProfileData, type Project } from '@/lib/types';
import { cn } from '@/lib/utils';

/** CSS custom properties for the entrance classes in globals.css. */
const timing = (delay: number, extra: Record<string, string> = {}) =>
  ({ '--d': `${delay}s`, ...extra }) as React.CSSProperties;

export const Hero = ({
  initialFeaturedProject,
  initialProfile,
}: {
  initialFeaturedProject?: Project | null;
  initialProfile?: ProfileData;
}) => {
  const { language } = useLanguage();
  const t = useT();
  const { projects, profile } = useProjectStore();

  const owner = profile?.name ? profile : initialProfile ?? profile;
  const name = resolveOwnerName(owner?.name);
  const [first, ...rest] = name.split(' ');
  const last = rest.pop() ?? '';
  const lines = [first, rest.join(' '), last].filter(Boolean);

  const featured = projects.find((p) => p.featured) ?? projects[0] ?? initialFeaturedProject ?? null;
  const featuredTitle = featured
    ? language === 'id'
      ? featured.titleId || featured.titleEn
      : featured.titleEn || featured.titleId
    : '';
  const photo = owner?.profilePictureUrl || '/profile-fallback.jpg';
  const cvUrl = owner?.cvUrl?.trim();

  // Entrance order: sticker, name line by line, text, photo, then the angkot drives in.
  return (
    <section id="hero" className="relative overflow-hidden pb-28 pt-28 sm:pt-32 lg:pb-36">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <span
            style={timing(0.05, { '--rot': '-4deg', '--rot-from': '-18deg' })}
            className="enter enter-drop ink-box inline-block bg-trayek px-4 py-1.5 font-display text-lg font-extrabold text-ink"
          >
            {t('Halo, saya', "Hi, I'm")}
          </span>

          <h1 className="mt-5 font-display text-[clamp(3.4rem,11vw,8.5rem)] font-extrabold leading-[0.86] tracking-[-0.05em] text-ink">
            {lines.map((line, i) => (
              <span key={line + i} className="block overflow-hidden pb-[0.06em]">
                <span
                  style={timing(0.15 + i * 0.09)}
                  className={cn('enter enter-rise block', i === lines.length - 1 && 'text-angkot')}
                >
                  {line}
                  {i === lines.length - 1 && <span className="text-rem">.</span>}
                </span>
              </span>
            ))}
          </h1>

          <p style={timing(0.45)} className="enter enter-fade mt-7 max-w-xl text-lg leading-relaxed text-ink-muted sm:text-xl">
            {t(
              'Siswa PPLG di SMK Wikrama Bogor. Saya membangun aplikasi web dengan Next.js dan Firebase, dari ide sampai bisa dipakai orang.',
              'PPLG student at SMK Wikrama Bogor. I build web apps with Next.js and Firebase, from an idea to something people can use.',
            )}
          </p>

          <div style={timing(0.55)} className="enter enter-fade mt-9 flex flex-wrap items-center gap-4">
            <a href="#portfolio" className={cn(inkButton.base, inkButton.green)}>
              {t('Lihat karya', 'See my work')}
              <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a href="#contact" className={cn(inkButton.base, inkButton.paper)}>
              {t('Hubungi saya', 'Get in touch')}
            </a>
            {cvUrl && (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 font-display font-bold text-ink underline decoration-2 underline-offset-4 hover:text-angkot"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                {t('Unduh CV', 'Download CV')}
              </a>
            )}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[340px] lg:max-w-none">
          <div
            aria-hidden="true"
            style={timing(0.3, { '--rot': '3deg', '--rot-from': '9deg' })}
            className="enter enter-drop absolute inset-0 translate-x-4 translate-y-4 rounded-lg border-2 border-ink bg-angkot"
          />
          <figure
            style={timing(0.4, { '--rot': '-3deg', '--rot-from': '-12deg' })}
            className="enter enter-drop ink-box relative bg-sheet p-3 pb-14"
          >
            <span
              aria-hidden="true"
              className="absolute -top-4 left-1/2 h-8 w-28 -translate-x-1/2 rotate-[4deg] border-2 border-ink/20 bg-trayek/80"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm border-2 border-ink bg-paper-soft">
              <Image
                src={photo}
                alt={t(`Foto ${name}`, `Photo of ${name}`)}
                fill
                priority
                sizes="(max-width: 1024px) 340px, 380px"
                className="object-cover"
              />
            </div>
            <figcaption className="absolute bottom-3 left-4 font-hand text-2xl text-ink">
              {t('ini saya', "that's me")} <span aria-hidden="true">↖</span>
            </figcaption>
          </figure>

          {featured && (
            <div
              style={timing(0.75, { '--rot': '4deg', '--rot-from': '-10deg' })}
              className="enter enter-pop absolute -bottom-10 -right-2 z-10 sm:-right-8"
            >
              <Link
                href={`/projects/${featured.id}`}
                className="ink-box ink-press flex max-w-[240px] items-center gap-3 bg-sheet px-4 py-3"
              >
                <span className="min-w-0">
                  <span className="block font-hand text-lg leading-none text-angkot">
                    {t('lagi dibanggakan', 'currently proud of')}
                  </span>
                  <span className="mt-1 block truncate font-display text-base font-extrabold text-ink">{featuredTitle}</span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Road along the bottom: the angkot drives in and stops at the stop sign. */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-14 border-t-2 border-ink bg-ink">
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-[repeating-linear-gradient(90deg,rgb(var(--trayek))_0_28px,transparent_28px_52px)]" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[52px] mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative h-20">
          <div className="absolute bottom-0 left-[46%] flex flex-col items-center sm:left-[52%]">
            <span className="trayek-plate px-2 py-0.5 text-[11px]">{t('Halte Wikrama', 'Wikrama stop')}</span>
            <span className="h-10 w-[3px] bg-ink" />
          </div>
          <div style={timing(0.9)} className="enter enter-drive absolute bottom-0 left-[8%] w-36 sm:w-44">
            <AngkotSide className="w-full" />
          </div>
        </div>
      </div>
    </section>
  );
};
