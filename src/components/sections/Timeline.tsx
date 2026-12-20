"use client";

import React, { useMemo, useRef, useState } from 'react';
import { m as motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Reveal, SectionHeading, useT } from '@/components/site/ui';
import { ExperienceDetailDialog, ExperienceThumb } from '@/components/site/experience-dialog';
import type { Experience } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TimelineProps {
  /** h1 when this section is the page's main heading (standalone page), h2 on the home page. */
  headingAs?: 'h1' | 'h2';
  initialExperiences?: Experience[];
}

/** First four-digit year in strings like "2021-2024" or "2025-NOW". */
const startYear = (year: string) => Number(year.match(/\d{4}/)?.[0] ?? 0);
const isOngoing = (year: string) => /now|sekarang|present|kini/i.test(year);

const Equalizer = () => (
  <span aria-hidden="true" className="flex h-4 items-end gap-[2px]">
    {[0, 0.2, 0.1].map((d) => (
      <span key={d} style={{ '--d': `${d}s` } as React.CSSProperties} className="eq-bar h-4 w-[3px] rounded-sm bg-brand" />
    ))}
  </span>
);

export const Timeline = ({ initialExperiences, headingAs = 'h2' }: TimelineProps) => {
  const { language } = useLanguage();
  const t = useT();
  const reduce = useReducedMotion();
  const { experiences: storeExperiences, isLoading } = useProjectStore();
  const [selected, setSelected] = useState<Experience | null>(null);
  // Always rendered, so useScroll has a target even while loading.
  const playlistRef = useRef<HTMLDivElement>(null);

  const tracks = useMemo(() => {
    const list = storeExperiences.length > 0 ? storeExperiences : initialExperiences ?? [];
    return [...list].sort((a, b) => startYear(a.year) - startYear(b.year));
  }, [storeExperiences, initialExperiences]);

  const firstYear = tracks.length > 0 ? startYear(tracks[0].year) : null;
  const playingIndex = tracks.findIndex((track) => isOngoing(track.year));

  // The progress bar plays through the playlist as it scrolls past.
  const { scrollYProgress } = useScroll({ target: playlistRef, offset: ['start 0.8', 'end 0.45'] });
  const eased = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });
  const scaleX = useTransform(eased, [0, 1], [0.02, 1]);

  return (
    <section id="journey" className="canvas-dots scroll-mt-20 border-t-2 border-ink bg-brand py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div>
            <SectionHeading
              as={headingAs}
              number="03"
              label={t('Rute', 'Route')}
              title={t('Sekolah dan pengalaman', 'School and experience')}
            />
          </div>
        </div>

        <div ref={playlistRef} className="lg:col-span-7">
          <Reveal>
            <div className="ink-box overflow-hidden bg-sheet text-ink">
              <div className="flex items-center gap-4 border-b-2 border-ink p-5">
                <div aria-hidden="true" className="flex h-20 w-20 shrink-0 flex-col justify-between rounded-md border-2 border-ink bg-brand p-2 text-white">
                  <span className="font-display text-lg font-extrabold leading-none">NAT</span>
                  <span className="flex items-end gap-[3px]">
                    {[0, 0.25, 0.1, 0.35].map((d) => (
                      <span key={d} style={{ '--d': `${d}s` } as React.CSSProperties} className="eq-bar h-5 w-1.5 rounded-sm bg-pop" />
                    ))}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="font-code text-xs uppercase tracking-[0.1em] text-ink-muted">Playlist</p>
                  <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">{t('Rute Nara', "Nara's route")}</p>
                  {tracks.length > 0 && (
                    <p className="text-sm text-ink-muted">
                      {t(`${tracks.length} riwayat`, `${tracks.length} entries`)}
                      {firstYear ? ` · ${firstYear} ${t('sampai sekarang', 'to now')}` : ''}
                    </p>
                  )}
                </div>
              </div>

              {isLoading && tracks.length === 0 ? (
                <div className="space-y-3 p-5" aria-busy="true" aria-label={t('Memuat riwayat', 'Loading history')}>
                  {[0, 1].map((i) => (
                    <div key={i} className="h-14 animate-pulse rounded-md bg-line" />
                  ))}
                </div>
              ) : (
                <ol>
                  {tracks.map((track, i) => {
                    const title = language === 'id' ? track.titleId || track.titleEn : track.titleEn || track.titleId;
                    const description =
                      language === 'id' ? track.descriptionId || track.descriptionEn : track.descriptionEn || track.descriptionId;
                    const playing = i === playingIndex;
                    return (
                      <li
                        key={track.id}
                        className={cn('track relative border-b border-line', playing && 'bg-brand-soft/60')}
                      >
                        <button
                          type="button"
                          onClick={() => setSelected(track)}
                          className={cn(
                            'grid min-h-[44px] w-full cursor-pointer grid-cols-[2.5rem_1fr] gap-3 px-5 py-4 text-left transition-colors hover:bg-brand-soft/40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand sm:grid-cols-[2.5rem_1fr_auto]',
                            playing && 'hover:bg-brand-soft/80'
                          )}
                        >
                          <span className="flex h-6 items-center font-code text-sm text-ink-muted tabular-nums">
                            {playing ? <Equalizer /> : String(i + 1).padStart(2, '0')}
                            {playing && <span className="sr-only">{t('sedang berjalan', 'now playing')}</span>}
                          </span>
                          <span className="flex min-w-0 items-start gap-3">
                            <ExperienceThumb exp={track} />
                            <span className="block min-w-0 flex-1">
                              <span className={cn('block font-display text-lg font-extrabold leading-tight', playing && 'text-brand')}>
                                {track.company}
                              </span>
                              {title && <span className="block text-sm font-semibold text-ink-muted">{title}</span>}
                              {description && <span className="mt-1.5 block text-sm text-ink-muted">{description}</span>}
                              <span className="mt-1.5 inline-block text-xs font-semibold text-brand underline decoration-1 underline-offset-2">
                                {t('Lihat detail', 'View details')}
                              </span>
                            </span>
                          </span>
                          <span className="col-start-2 pt-0.5 font-code text-sm text-ink-muted sm:col-start-3">
                            {track.year}
                          </span>
                        </button>
                        <span aria-hidden="true" className="track-scrub pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-brand" />
                      </li>
                    );
                  })}
                  <li className="grid grid-cols-[2.5rem_1fr_auto] gap-3 px-5 py-4">
                    <span className="font-code text-sm text-ink-muted tabular-nums">{String(tracks.length + 1).padStart(2, '0')}</span>
                    <div>
                      <p className="font-display text-lg font-extrabold leading-tight">{t('Tempat magang', 'An internship')}</p>
                      <p className="font-hand text-xl text-brand">{t('berikutnya, mungkin di tempatmu?', 'next, maybe at your place?')}</p>
                      <a
                        href="#contact"
                        className="mt-1 inline-flex min-h-[44px] items-center font-display text-sm font-extrabold underline decoration-2 underline-offset-4 hover:text-brand"
                      >
                        {t('Kabari saya', 'Let me know')}
                      </a>
                    </div>
                    <span className="pt-0.5 font-code text-sm text-ink-muted">--:--</span>
                  </li>
                </ol>
              )}

              {/* Progress bar: fills as the playlist scrolls past. */}
              <div aria-hidden="true" className="border-t-2 border-ink px-5 py-4">
                <div className="h-2 overflow-hidden rounded-full bg-line">
                  {reduce ? (
                    <div className="h-full w-full bg-brand" />
                  ) : (
                    <motion.div style={{ scaleX }} className="h-full origin-left rounded-full bg-brand" />
                  )}
                </div>
                <div className="mt-2 flex justify-between font-code text-xs text-ink-muted">
                  <span>{firstYear ?? '----'}</span>
                  <span>{t('sekarang', 'now')}</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
      <ExperienceDetailDialog
        experience={selected}
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </section>
  );
};
