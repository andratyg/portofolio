"use client";

import React, { useMemo, useRef, useState } from 'react';
import { m as motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { ExperienceDetailDialog, ExperienceThumb } from '@/components/site/experience-dialog';
import { useListNote } from '@/components/site/list-note';
import { Reveal, SectionHeading, useT } from '@/components/site/ui';
import { ACTIVITIES_SHOWN, detailLabel, journeyStops, type JourneyStop } from '@/lib/journey';
import type { Experience } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TimelineProps {
  /** h1 when this section is the page's main heading (standalone page), h2 on the home page. */
  headingAs?: 'h1' | 'h2';
  initialExperiences?: Experience[];
}

// The rail sits on the middle of the logos and stops at their edges, so these sizes go together.
const TRACK =
  'relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 px-4 py-5 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-x-5 sm:px-6 sm:py-6';
const LOGO = 'h-10 w-10 sm:h-12 sm:w-12';
const RAIL_X = 'left-9 sm:left-12';
const RAIL_ABOVE = 'top-0 h-5 sm:h-6';
const RAIL_BELOW = 'bottom-0 top-[3.75rem] sm:top-[4.5rem]';

/** One piece of the line that joins the logos. Dashed where the journey still has to happen. */
const Rail = ({ className, dashed }: { className: string; dashed?: boolean }) => (
  <span
    aria-hidden="true"
    className={cn('absolute -translate-x-1/2 border-l-2 border-ink', RAIL_X, dashed && 'border-dashed', className)}
  />
);

/** Equalizer bars: they move for a few seconds once they are on screen, then rest. */
function Equalizer({ bars, className }: { bars: string[]; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  return (
    <span ref={ref} aria-hidden="true" className="flex items-end gap-[3px]">
      {bars.map((height, i) => (
        <span
          key={i}
          style={{ '--d': `${(i % 3) * 0.15}s`, animationIterationCount: 5 } as React.CSSProperties}
          className={cn('rounded-sm', className, height, seen && 'eq-bar')}
        />
      ))}
    </span>
  );
}

function Track({
  stop,
  number,
  last,
  heading: Heading,
  onOpen,
}: {
  stop: JourneyStop;
  number: number;
  last: boolean;
  heading: 'h2' | 'h3';
  onOpen: (entry: Experience) => void;
}) {
  const { language } = useLanguage();
  const activities = stop.activities.slice(0, ACTIVITIES_SHOWN);

  return (
    <li
      className={cn(
        'track transition-colors active:bg-brand-soft',
        TRACK,
        stop.ongoing ? 'bg-brand-soft/60 hover:bg-brand-soft/80' : 'hover:bg-brand-soft/40',
      )}
    >
      {number > 1 && <Rail className={RAIL_ABOVE} />}
      <Rail className={RAIL_BELOW} dashed={last} />
      {/* The logo covers the track number, which stays for an entry without a logo. */}
      <span
        aria-hidden="true"
        className={cn('relative grid place-items-center rounded-md border-2 border-ink bg-white font-code text-sm font-bold', LOGO)}
      >
        {number}
        <ExperienceThumb exp={stop.entry} className={cn('absolute -left-0.5 -top-0.5 max-w-none', LOGO)} />
      </span>

      <div className="min-w-0 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div>
          {stop.period && (
            <p className="flex items-center gap-2.5 font-code text-sm font-bold tabular-nums text-brand">
              {stop.period}
              {stop.ongoing && <Equalizer bars={['h-2', 'h-4', 'h-3']} className="w-[3px] bg-brand" />}
            </p>
          )}
          <Heading className="mt-0.5 break-words font-display text-xl font-extrabold leading-tight sm:text-2xl">
            {stop.name}
          </Heading>
          {stop.program && <p className="mt-1 font-semibold text-ink-muted">{stop.program}</p>}
          {stop.description && (
            <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">{stop.description}</p>
          )}
        </div>
        {activities.length > 0 && (
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm leading-relaxed marker:text-brand sm:text-base lg:row-span-2 lg:mt-6">
            {activities.map((activity, i) => (
              <li key={`${i}-${activity}`}>{activity}</li>
            ))}
          </ul>
        )}
        {/* The button stretches over the whole row, so a tap anywhere on it opens the details. */}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => onOpen(stop.entry)}
          className="mt-1 inline-flex min-h-[44px] items-center justify-self-start text-left text-sm font-semibold text-brand underline decoration-1 underline-offset-2 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-4 focus-visible:after:outline-brand lg:col-start-1"
        >
          <span>
            {detailLabel(stop, language)}
            <span className="sr-only">, {stop.name}</span>
          </span>
        </button>
      </div>
      <span aria-hidden="true" className="track-scrub pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-brand" />
    </li>
  );
}

export const Timeline = ({ initialExperiences, headingAs = 'h2' }: TimelineProps) => {
  const { language } = useLanguage();
  const t = useT();
  const { experiences: storeExperiences, isLoading } = useProjectStore();
  const note = useListNote('journey');
  const [selected, setSelected] = useState<Experience | null>(null);
  // Always rendered, so useScroll has a target even while loading.
  const playlistRef = useRef<HTMLDivElement>(null);

  const stops = useMemo(
    () => journeyStops(storeExperiences.length > 0 ? storeExperiences : initialExperiences ?? [], language),
    [storeExperiences, initialExperiences, language],
  );
  const firstYear = stops[0]?.entry.year?.match(/\d{4}/)?.[0];

  // The progress bar plays through the playlist as it scrolls past.
  const { scrollYProgress } = useScroll({ target: playlistRef, offset: ['start 0.8', 'end 0.45'] });
  const eased = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });
  const scaleX = useTransform(eased, [0, 1], [0.02, 1]);

  return (
    <section id="journey" className="canvas-dots scroll-mt-20 border-t-2 border-ink bg-brand py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          as={headingAs}
          number="03"
          label={t('Riwayat', 'Journey')}
          title={t('Sekolah dan pengalaman', 'School and experience')}
        />

        <div ref={playlistRef} className="mt-12 sm:mt-14">
          <Reveal>
            <div className="ink-box overflow-hidden break-words bg-sheet text-ink">
              {/* The text goes under the cover when large text leaves too little room beside it. */}
              <div className="flex flex-wrap items-center gap-4 border-b-2 border-ink p-4 sm:px-6 sm:py-5">
                <div aria-hidden="true" className="flex h-20 w-20 shrink-0 flex-col justify-between rounded-md border-2 border-ink bg-brand p-2 text-white">
                  <span className="font-display text-lg font-extrabold leading-none">NAT</span>
                  <Equalizer bars={['h-3', 'h-5', 'h-2', 'h-4']} className="w-1.5 bg-pop" />
                </div>
                <div className="min-w-0 flex-1 basis-32">
                  <p className="font-code text-xs uppercase tracking-[0.1em] text-ink-muted">Playlist</p>
                  <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">{t('Riwayat Nara', "Nara's journey")}</p>
                  {stops.length > 0 && (
                    <p className="text-sm text-ink-muted">
                      {t(`${stops.length} riwayat`, `${stops.length} entries`)}
                      {firstYear && ` · ${firstYear} ${t('sampai sekarang', 'to now')}`}
                    </p>
                  )}
                </div>
              </div>

              {stops.length > 0 ? (
                <ol>
                  {stops.map((stop, i) => (
                    <Track
                      key={stop.entry.id}
                      stop={stop}
                      number={i + 1}
                      last={i === stops.length - 1}
                      heading={headingAs === 'h1' ? 'h2' : 'h3'}
                      onOpen={setSelected}
                    />
                  ))}
                  <li className={TRACK}>
                    <Rail className={RAIL_ABOVE} dashed />
                    <span
                      aria-hidden="true"
                      className={cn('grid place-items-center rounded-md border-2 border-dashed border-ink font-hand text-3xl leading-none text-brand', LOGO)}
                    >
                      ?
                    </span>
                    <div>
                      <p className="font-display text-xl font-extrabold leading-tight sm:text-2xl">{t('Tempat magang', 'An internship')}</p>
                      <p className="font-hand text-xl text-brand">{t('berikutnya, mungkin di tempatmu?', 'next, maybe at your place?')}</p>
                      <a
                        href="#contact"
                        className="mt-1 inline-flex min-h-[44px] items-center font-display text-sm font-extrabold underline decoration-2 underline-offset-4 hover:text-brand"
                      >
                        {t('Kabari saya', 'Let me know')}
                      </a>
                    </div>
                  </li>
                </ol>
              ) : isLoading ? (
                // About as tall as two schools and the internship row, so the page does not jump.
                <div
                  role="status"
                  className="grid min-h-[65rem] auto-rows-fr gap-4 p-4 sm:min-h-[54rem] sm:p-6 md:min-h-[49rem] lg:min-h-[38rem] xl:min-h-[32rem]"
                >
                  <span className="sr-only">{note}</span>
                  {[0, 1].map((i) => (
                    <div key={i} aria-hidden="true" className="animate-pulse rounded-md bg-line" />
                  ))}
                </div>
              ) : (
                <p role="status" className="p-8 text-center font-display text-lg font-bold text-ink-muted">
                  {note}
                </p>
              )}

              {/* Progress bar: fills as the playlist scrolls past. */}
              <div aria-hidden="true" className="border-t-2 border-ink px-4 py-4 sm:px-6">
                <div className="h-2 overflow-hidden rounded-full bg-line">
                  <motion.div style={{ scaleX }} className="h-full origin-left rounded-full bg-brand motion-reduce:!transform-none" />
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
