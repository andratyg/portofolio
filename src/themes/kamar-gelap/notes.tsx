"use client";

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Reveal, useT } from '@/components/site/ui';
import { CertificateLink, CertificatePicture, useCertificateSheet } from '@/components/site/certificate-sheet';
import { ExperienceDetailDialog, ExperienceThumb } from '@/components/site/experience-dialog';
import { useListNote } from '@/components/site/list-note';
import { RoomHeading, TONES, toneStyle } from '@/themes/kamar-gelap/ui';
import { certificateDate, certificateIssuer, certificateTitle, sortCertificates } from '@/lib/certificate';
import { ACTIVITIES_SHOWN, detailLabel, journeyStops, type JourneyStop } from '@/lib/journey';
import { pick, profileFacts, splitLead } from '@/lib/profile';
import { cn } from '@/lib/utils';
import type { Certificate, Experience } from '@/lib/types';

/** One school or job on the strip: its period on the edge of the film, the rest in the frame. */
function FilmFrame({
  stop,
  index,
  onOpen,
}: {
  stop: JourneyStop;
  index: number;
  onOpen: (entry: Experience) => void;
}) {
  const { language } = useLanguage();

  return (
    <li
      data-ongoing={stop.ongoing}
      style={toneStyle(TONES[(index + 1) % TONES.length])}
      className="film-cell flex flex-col pb-2 pl-7 pr-2 pt-3 md:px-2 md:py-8"
    >
      <Reveal delay={(index % 3) * 0.08} className="flex flex-1 flex-col break-words">
        <p className="font-display text-3xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-[rgb(var(--accent))]">
          {stop.period}
        </p>
        <div className="mt-2.5 flex flex-1 flex-col rounded-sm bg-[rgb(var(--accent)/0.15)] px-3.5 pb-1.5 pt-3.5 text-[0.9375rem] leading-normal text-brand-soft md:px-5 md:pb-2.5 md:pt-5 md:text-base">
          <div className="flex items-start">
            {/* Hidden, because the logo's alt text is the name in the heading. The space beside it
                belongs to the logo, so a name without one starts at the edge. */}
            <span aria-hidden="true" className="shrink-0">
              <ExperienceThumb exp={stop.entry} className="mr-3.5 border-white/25" />
            </span>
            <div className="min-w-0 self-center text-white">
              <h3 className="text-xl font-extrabold leading-tight">{stop.name}</h3>
              {stop.program && <p className="mt-0.5 font-semibold leading-snug">{stop.program}</p>}
            </div>
          </div>
          {stop.description && <p className="mt-3 md:mt-4">{stop.description}</p>}
          {stop.activities.length > 0 && (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-white marker:text-[rgb(var(--accent))] md:mt-4">
              {stop.activities.slice(0, ACTIVITIES_SHOWN).map((activity, i) => (
                <li key={`${i}-${activity}`}>{activity}</li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => onOpen(stop.entry)}
            aria-haspopup="dialog"
            className="min-h-[44px] self-start text-left text-sm font-semibold text-white underline decoration-2 underline-offset-4 hover:text-[rgb(var(--accent))] active:text-brand-soft md:mt-1"
          >
            {detailLabel(stop, language)}
            <span className="sr-only">: {stop.name}</span>
          </button>
        </div>
      </Reveal>
    </li>
  );
}

/** The bio with a few short facts beside it. */
function About() {
  const { language } = useLanguage();
  const { profile } = useProjectStore();

  const [lead, rest] = splitLead(pick(language, profile.aboutMeId, profile.aboutMeEn));
  const facts = profileFacts(profile, language);

  if (!lead && !rest && facts.length === 0) return null;

  return (
    <div className="mt-16 break-words sm:mt-28">
      <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-white sm:text-3xl">
        {pick(language, profile.aboutHeadingId, profile.aboutHeadingEn)}
      </h2>
      <div className="mt-5 grid max-w-2xl grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        {(lead || rest) && (
          <div>
            {lead && <p className="text-xl font-semibold leading-snug text-white sm:text-2xl">{lead}</p>}
            {rest && <p className={cn('whitespace-pre-line leading-relaxed text-brand-soft', lead && 'mt-4')}>{rest}</p>}
          </div>
        )}
        {facts.length > 0 && (
          <dl className="divide-y divide-white/15 self-start border-y border-white/15">
            {facts.map((fact, i) => (
              <div key={i} className="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-x-4 py-2.5">
                <dt className="text-sm text-brand-soft">{fact.label}</dt>
                <dd className="font-semibold text-white">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

/** Schools and jobs as one strip of developed film, oldest first, then the bio. */
export function JourneyFilm() {
  const t = useT();
  const { language } = useLanguage();
  const { experiences, isLoading } = useProjectStore();
  const note = useListNote('journey');
  const [selected, setSelected] = useState<Experience | null>(null);
  const stops = useMemo(() => journeyStops(experiences, language), [experiences, language]);

  return (
    <section id="journey" className="scroll-mt-20 overflow-x-clip border-t border-white/10 bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RoomHeading tone="fixer" title={t('Sekolah dan pengalaman', 'School and experience')} />
        {stops.length > 0 ? (
          <ol
            className={cn(
              '-mx-4 mt-10 grid grid-cols-1 sm:-mx-6 sm:mt-12 md:mx-0 md:gap-y-8',
              stops.length === 1 && 'md:max-w-2xl',
              // Of two, the latest gets the wider frame, since it usually says the most.
              stops.length === 2 && 'md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]',
              stops.length > 2 && 'md:grid-cols-2 lg:grid-cols-3',
            )}
          >
            {stops.map((stop, i) => (
              <FilmFrame key={stop.entry.id} stop={stop} index={i} onOpen={setSelected} />
            ))}
          </ol>
        ) : (
          // While loading, about as tall as the strip, so the page does not jump when it arrives.
          <p
            role="status"
            className={cn(
              'mt-10 text-lg text-brand-soft',
              isLoading && 'min-h-[60rem] sm:min-h-[48rem] md:min-h-[42rem] lg:min-h-[34rem]',
            )}
          >
            {note}
          </p>
        )}
        <About />
      </div>
      <ExperienceDetailDialog
        experience={selected}
        open={Boolean(selected)}
        onOpenChange={(open) => { if (!open) setSelected(null); }}
      />
    </section>
  );
}

const SHOWN = 8;
const SHOWN_ON_PHONE = 6;

/** One certificate in the log. Its own small picture gives way to the big print from `lg`. */
function LogRow({
  cert,
  index,
  active,
  onPoint,
  onOpen,
}: {
  cert: Certificate;
  index: number;
  active: boolean;
  onPoint: () => void;
  onOpen: (cert: Certificate) => void;
}) {
  const { language } = useLanguage();
  const issuer = certificateIssuer(cert);

  return (
    <Reveal
      as="li"
      delay={Math.min(index, 6) * 0.04}
      className={cn(
        'border-b border-white/15 sm:max-lg:odd:pr-4 sm:max-lg:even:pl-4',
        index >= SHOWN_ON_PHONE && 'max-sm:hidden',
      )}
    >
      <div
        data-active={active}
        style={toneStyle(TONES[index % TONES.length])}
        className="log-row group relative flex h-full items-center gap-3.5 py-3"
      >
        <CertificatePicture cert={cert} sizes="96px" className="w-[104px] shrink-0 border-4 border-sheet lg:hidden" />
        <div className="min-w-0 flex-1 break-words lg:grid lg:grid-cols-[7rem_minmax(0,1fr)] lg:gap-x-5">
          <h3 className="font-body font-semibold leading-snug tracking-normal text-white lg:col-start-2">
            {/* The ::after covers the whole row, so all of it can be clicked and is framed on focus. */}
            <CertificateLink
              cert={cert}
              onOpen={onOpen}
              onPointerEnter={onPoint}
              onFocus={onPoint}
              className="after:absolute after:inset-0 after:rounded-sm active:after:bg-white/5 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-offset-2 focus-visible:after:outline-pop"
            >
              {certificateTitle(cert, language)}
            </CertificateLink>
          </h3>
          {issuer && <p className="mt-0.5 text-sm text-brand-soft lg:col-start-2">{issuer}</p>}
          <p className="mt-0.5 text-sm font-semibold tabular-nums text-[rgb(var(--accent))] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:text-base lg:leading-snug">
            {certificateDate(cert.year, language)}
          </p>
        </div>
        <ArrowUpRight
          className="hidden h-5 w-5 shrink-0 text-brand-soft transition-[transform,color] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[rgb(var(--accent))] lg:block"
          aria-hidden="true"
        />
      </div>
    </Reveal>
  );
}

/**
 * Certificates as a darkroom log, newest first. From `lg` one large print hangs beside it: the
 * row last touched by the pointer or the keyboard, or the newest one.
 */
export function CertificateLog() {
  const t = useT();
  const { certificates, isLoading } = useProjectStore();
  const note = useListNote('certificates');
  const rows = useMemo(() => sortCertificates(certificates), [certificates]);
  const { openCertificate, sheet } = useCertificateSheet(rows);
  const [pointedId, setPointedId] = useState('');

  const shown = rows.slice(0, SHOWN);
  const printed = Math.max(0, shown.findIndex((cert) => cert.id === pointedId));

  return (
    <section id="certificates" className="scroll-mt-20 border-t border-white/10 bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RoomHeading
          tone="pop"
          title={t('Sertifikat', 'Certificates')}
          sub={
            rows.length > 0
              ? t(`${rows.length} sertifikat, yang terbaru di atas.`, `${rows.length} certificates, newest first.`)
              : undefined
          }
        />
        {rows.length > 0 ? (
          <div className="mt-10 sm:mt-12 lg:grid lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-12 xl:gap-16">
            <ul className="grid grid-cols-1 content-start border-t border-white/15 sm:grid-cols-2 lg:grid-cols-1">
              {shown.map((cert, i) => (
                <LogRow
                  key={cert.id}
                  cert={cert}
                  index={i}
                  active={i === printed}
                  onPoint={() => setPointedId(cert.id)}
                  onOpen={openCertificate}
                />
              ))}
            </ul>
            <div
              aria-hidden="true"
              style={toneStyle(TONES[printed % TONES.length])}
              className="log-print sticky top-24 hidden self-start border-t-2 border-white/35 pt-3 lg:block"
            >
              <div className="relative bg-sheet p-4 pb-14">
                <span className="peg left-[18%]" />
                <span className="peg right-[18%]" />
                {/* Keyed, so the old picture does not stay up for the new row while the next one loads. */}
                <CertificatePicture key={shown[printed].id} cert={shown[printed]} sizes="368px" />
              </div>
            </div>
          </div>
        ) : (
          // While loading, about as tall as the log and its link.
          <p
            role="status"
            className={cn(
              'mt-10 text-lg text-brand-soft',
              isLoading && 'min-h-[48rem] sm:min-h-[44rem] md:min-h-[38rem] lg:min-h-[45rem]',
            )}
          >
            {note}
          </p>
        )}
        {rows.length > SHOWN_ON_PHONE && (
          <Link
            href="/certificates"
            className={cn(
              'mt-8 inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-white',
              rows.length <= SHOWN && 'sm:hidden',
            )}
          >
            <span className="underline decoration-pop decoration-2 underline-offset-4">
              {t(`Lihat semua ${rows.length} sertifikat`, `See all ${rows.length} certificates`)}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
      {sheet}
    </section>
  );
}
