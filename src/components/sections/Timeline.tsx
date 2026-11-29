"use client";

import React, { useMemo, useRef } from 'react';
import { m as motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { AngkotTop } from '@/components/site/Angkot';
import { Reveal, SectionHeading, useT } from '@/components/site/ui';
import type { Experience } from '@/lib/types';

interface TimelineProps {
  initialExperiences?: Experience[];
}

/** First four-digit year in strings like "2021-2024" or "2025-NOW". */
const startYear = (year: string) => Number(year.match(/\d{4}/)?.[0] ?? 0);

export const Timeline = ({ initialExperiences }: TimelineProps) => {
  const { language } = useLanguage();
  const t = useT();
  const reduce = useReducedMotion();
  const { experiences: storeExperiences, isLoading } = useProjectStore();
  const routeRef = useRef<HTMLDivElement>(null);

  const stops = useMemo(() => {
    const list = storeExperiences.length > 0 ? storeExperiences : initialExperiences ?? [];
    return [...list].sort((a, b) => startYear(a.year) - startYear(b.year));
  }, [storeExperiences, initialExperiences]);

  // The angkot travels down the road as the route scrolls through the viewport.
  const { scrollYProgress } = useScroll({ target: routeRef, offset: ['start 0.75', 'end 0.55'] });
  const eased = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });
  const top = useTransform(eased, [0, 1], ['0%', '100%']);

  return (
    <section id="journey" className="halftone scroll-mt-20 border-t-2 border-ink py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              number="03"
              label={t('Rute', 'Route')}
              title={t('Rute sejauh ini', 'The route so far')}
              note={t('dari Cigombong ke Wikrama, naik angkot', 'from Cigombong to Wikrama, by angkot')}
            />
            <p className="mt-6 max-w-md text-lg text-ink-muted">
              {t(
                'Setiap halte adalah satu tahap sekolah atau pengalaman. Halte terakhir masih kosong.',
                'Each stop is a stage of school or experience. The last stop is still open.',
              )}
            </p>
          </div>
        </div>

        {/* The ref sits on an always-rendered wrapper so useScroll has a target while loading. */}
        <div ref={routeRef} className="relative lg:col-span-7">
          {isLoading && stops.length === 0 ? (
            <div className="space-y-6" aria-busy="true" aria-label={t('Memuat riwayat', 'Loading history')}>
              {[0, 1].map((i) => (
                <div key={i} className="ml-16 h-36 animate-pulse rounded-lg border-2 border-ink/20 bg-paper-soft" />
              ))}
            </div>
          ) : (
            <ol className="relative space-y-10 pl-16 sm:pl-20">
              {/* The road */}
              <li aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-10 rounded-sm border-2 border-ink bg-ink sm:w-12">
                <span className="absolute inset-y-2 left-1/2 w-[3px] -translate-x-1/2 bg-[repeating-linear-gradient(180deg,rgb(var(--trayek))_0_18px,transparent_18px_34px)]" />
                {!reduce && (
                  <motion.span style={{ top }} className="absolute left-1/2 z-10 w-7 -translate-x-1/2 -translate-y-1/2 sm:w-8">
                    <AngkotTop className="w-full drop-shadow-[2px_2px_0_rgb(var(--ink))]" />
                  </motion.span>
                )}
              </li>

              {stops.map((stop, i) => {
                const title = language === 'id' ? stop.titleId || stop.titleEn : stop.titleEn || stop.titleId;
                const description =
                  language === 'id' ? stop.descriptionId || stop.descriptionEn : stop.descriptionEn || stop.descriptionId;
                return (
                  <Reveal as="li" key={stop.id} delay={i * 0.05} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[3.05rem] top-6 h-5 w-5 rounded-full border-2 border-ink bg-rem sm:-left-[3.55rem]"
                    />
                    <div className="ink-box bg-sheet p-5 sm:p-6">
                      <span className="trayek-plate text-[11px]">{stop.year}</span>
                      <h3 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.02em] text-ink">{stop.company}</h3>
                      {title && <p className="font-display font-bold text-angkot">{title}</p>}
                      {description && <p className="mt-3 text-ink-muted">{description}</p>}
                    </div>
                  </Reveal>
                );
              })}

              <Reveal as="li" delay={0.1} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[3.05rem] top-6 h-5 w-5 rounded-full border-2 border-dashed border-ink bg-paper sm:-left-[3.55rem]"
                />
                <div className="rounded-lg border-2 border-dashed border-ink/50 p-5 sm:p-6">
                  <span className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-ink-muted">
                    {t('Halte berikutnya', 'Next stop')}
                  </span>
                  <p className="mt-2 font-display text-2xl font-extrabold text-ink">{t('Tempat magang', 'An internship')}</p>
                  <p className="mt-1 font-hand text-2xl text-angkot">
                    {t('sedang dicari, mungkin di tempatmu?', 'still looking, maybe at your place?')}
                  </p>
                  <a
                    href="#contact"
                    className="mt-3 inline-flex min-h-[44px] items-center font-display font-extrabold text-ink underline decoration-2 underline-offset-4 hover:text-angkot"
                  >
                    {t('Kabari saya', 'Let me know')}
                  </a>
                </div>
              </Reveal>
            </ol>
          )}
        </div>
      </div>
    </section>
  );
};
