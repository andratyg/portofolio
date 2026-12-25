"use client";

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Reveal, useT } from '@/components/site/ui';
import { CertificateLink, CertificatePicture, useCertificateSheet } from '@/components/site/certificate-sheet';
import { ExperienceDetailDialog, ExperienceThumb } from '@/components/site/experience-dialog';
import { useListNote } from '@/components/site/list-note';
import { ZoomLink } from '@/components/site/zoom-link';
import { certificateDate, certificateIssuer, certificateTitle, sortCertificates } from '@/lib/certificate';
import { ACTIVITIES_SHOWN, detailLabel, journeyStops, type JourneyStop } from '@/lib/journey';
import { pick, profileFacts, splitLead } from '@/lib/profile';
import type { Certificate, Experience, Project } from '@/lib/types';
import { cn } from '@/lib/utils';
import { startYear } from './room';

/** Section heading for the night room: a handwritten note in lamp yellow over a large title. */
function NightHeading({ note, title, sub }: { note?: string; title: string; sub?: string }) {
  return (
    <div className="max-w-3xl">
      {note && <p className="font-hand text-2xl text-pop">{note}</p>}
      <h2 className={`${note ? 'mt-1 ' : ''}text-[clamp(2.25rem,5.5vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-white [overflow-wrap:anywhere]`}>
        {title}
      </h2>
      {sub && <p className="mt-4 max-w-xl text-lg text-brand-soft">{sub}</p>}
    </div>
  );
}

const TYPE_LABEL: Record<Project['type'], string> = { web: 'Web', ui: 'UI/UX', backend: 'Backend' };
const TILT = ['-rotate-[1.5deg]', 'rotate-1', '-rotate-[0.5deg]'];

/** One project standing on the shelf, with its label under the plank. */
function ShelfItem({ project, tilt }: { project: Project; tilt: string }) {
  const t = useT();
  const { language } = useLanguage();
  const title = language === 'id' ? project.titleId || project.titleEn : project.titleEn || project.titleId;
  const description =
    language === 'id'
      ? project.shortDescriptionId || project.shortDescriptionEn
      : project.shortDescriptionEn || project.shortDescriptionId;
  const href = `/projects/${project.id}`;

  return (
    <li data-zoom-root className="group flex flex-col">
      <div className="px-5 sm:px-6">
        <ZoomLink
          href={href}
          image={project.imageUrl}
          tabIndex={-1}
          aria-hidden="true"
          data-zoom-source
          className={cn(
            'ink-box block origin-bottom bg-sheet p-2 transition-transform duration-300 group-hover:-translate-y-2 motion-reduce:transition-none',
            tilt,
          )}
        >
          <span className="relative block aspect-[4/3] overflow-hidden bg-brand-deep">
            {project.imageUrl ? (
              <Image src={project.imageUrl} alt="" fill loading="lazy" sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 340px" className="object-cover object-top" />
            ) : (
              <span className="absolute inset-0 grid place-items-center font-display text-5xl font-extrabold text-white/30">{title.slice(0, 2)}</span>
            )}
          </span>
        </ZoomLink>
      </div>
      {/* The plank. Cells sit edge to edge, so the planks of one row join into one shelf. */}
      <div aria-hidden="true" className="h-3 border-y-2 border-ink bg-sheet" />
      <div className="px-5 pt-5 sm:px-6">
        <p className="text-sm font-semibold text-pop">
          {TYPE_LABEL[project.type] ?? project.type}
          {project.technologies?.length > 0 && <span className="text-brand-soft"> · {project.technologies.slice(0, 3).join(', ')}</span>}
        </p>
        <h3 className="mt-2 text-2xl font-extrabold leading-tight tracking-[-0.03em] text-white">
          <ZoomLink href={href} image={project.imageUrl} className="hover:text-pop">
            {title}
          </ZoomLink>
        </h3>
        {description && <p className="mt-2 line-clamp-2 text-brand-soft">{description}</p>}
        <ZoomLink href={href} image={project.imageUrl} className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-white">
          <span className="underline decoration-pop decoration-2 underline-offset-4">{t('Baca ceritanya', 'Read the story')}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </ZoomLink>
      </div>
    </li>
  );
}

/** The work as things on a shelf, featured first. */
export function WorkShelf() {
  const t = useT();
  const { projects } = useProjectStore();
  const items = useMemo(() => [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)), [projects]);
  if (items.length === 0) return null;

  return (
    <section id="portfolio" className="scroll-mt-20 bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <NightHeading
          title={t('Karya', 'Work')}
          sub={t(`${items.length} karya.`, `${items.length} projects.`)}
        />
        <ul className="mt-14 grid gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <ShelfItem key={p.id} project={p} tilt={TILT[i % TILT.length]} />
          ))}
        </ul>
      </div>
    </section>
  );
}

/** One school or job: a calendar page with the year it began, and what happened there beside it. */
function CalendarStop({
  stop,
  index,
  last,
  onOpen,
}: {
  stop: JourneyStop;
  index: number;
  last: boolean;
  onOpen: () => void;
}) {
  const t = useT();
  const { language } = useLanguage();
  const activities = stop.activities.slice(0, ACTIVITIES_SHOWN);

  return (
    <Reveal
      as="li"
      delay={index * 0.06}
      className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-x-8"
    >
      {/* Hidden, because the period beside it already says the year. */}
      <div aria-hidden="true" className="flex flex-col">
        <div className="overflow-hidden rounded-md bg-sheet text-ink">
          <div className="flex h-6 items-center justify-center gap-3.5 border-b-2 border-ink bg-pop sm:h-7 sm:gap-7">
            <span className="h-2 w-2 rounded-full bg-brand-deep sm:h-2.5 sm:w-2.5" />
            <span className="h-2 w-2 rounded-full bg-brand-deep sm:h-2.5 sm:w-2.5" />
          </div>
          <div className="grid h-10 place-items-center font-display text-[1.375rem] font-extrabold leading-none tracking-[-0.04em] tabular-nums sm:h-16 sm:text-[2.125rem]">
            {startYear(stop.entry.year) || ''}
          </div>
        </div>
        {/* The space between stops is inside the row, so this line reaches the next page. */}
        {(stop.ongoing || !last) && (
          <div className={cn('flex-1 self-center border-l-[3px] border-sheet/30', stop.ongoing && 'border-dashed')} />
        )}
      </div>

      <div
        className={cn(
          'break-words text-[0.9375rem] leading-relaxed sm:text-base sm:leading-relaxed',
          activities.length > 0 && 'lg:grid lg:grid-cols-2 lg:gap-x-14',
          !last && 'pb-10 sm:pb-16',
        )}
      >
        <div className="min-w-0">
          {stop.period && (
            <p className="font-display text-lg font-extrabold tabular-nums text-pop sm:text-xl">{stop.period}</p>
          )}
          {/* The name goes under the logo when large text leaves too little room beside it. */}
          <div className="mt-1.5 flex flex-wrap items-center gap-y-2 sm:mt-2">
            {/* Hidden, because the logo's alt text is the name in the heading. */}
            <span aria-hidden="true" className="shrink-0">
              <ExperienceThumb exp={stop.entry} className="mr-3" />
            </span>
            <h3 className="min-w-0 flex-1 basis-32 text-[clamp(1.5rem,2.6vw,1.875rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-white">
              {stop.name}
            </h3>
          </div>
          {stop.program && <p className="mt-2.5 font-semibold text-white sm:mt-3 sm:text-lg">{stop.program}</p>}
          {stop.description && (
            <p className="mt-2 max-w-xl whitespace-pre-line text-brand-soft">{stop.description}</p>
          )}
        </div>

        <div className="min-w-0">
          {activities.length > 0 && (
            <ul
              aria-label={t(`Kegiatan di ${stop.name}`, `Activities at ${stop.name}`)}
              className="mt-4 max-w-xl list-disc space-y-1.5 pl-5 text-white marker:text-pop sm:space-y-2 lg:mt-0"
            >
              {activities.map((item, i) => (
                <li key={`${i}-${item}`}>{item}</li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={onOpen}
            aria-haspopup="dialog"
            className="mt-1 inline-flex min-h-[44px] items-center text-left text-sm font-semibold text-white hover:text-pop active:text-brand-soft"
          >
            <span className="underline decoration-pop decoration-2 underline-offset-4">{detailLabel(stop, language)}</span>
            <span className="sr-only">: {stop.name}</span>
          </button>
        </div>
      </div>
    </Reveal>
  );
}

/** The bio, with a few facts as notes taped to the wall. */
function AboutMe() {
  const t = useT();
  const { language } = useLanguage();
  const { profile } = useProjectStore();
  const [lead, rest] = splitLead(pick(language, profile.aboutMeId, profile.aboutMeEn));
  const hasBio = Boolean(lead || rest);
  const facts = profileFacts(profile, language);

  if (!hasBio && facts.length === 0) return null;

  return (
    <div className="mt-16 break-words sm:mt-28">
      <h2 className="text-[clamp(1.75rem,3.6vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-white">
        {pick(language, profile.aboutHeadingId, profile.aboutHeadingEn)}
      </h2>
      <div className="mt-5 grid gap-8 sm:mt-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        {hasBio && (
          <div className="min-w-0 max-w-2xl">
            {lead && <p className="text-[1.375rem] font-semibold leading-snug text-white lg:text-[1.75rem]">{lead}</p>}
            {rest && (
              <p className="mt-4 whitespace-pre-line leading-relaxed text-brand-soft first:mt-0 sm:text-lg sm:leading-relaxed lg:mt-6">
                {rest}
              </p>
            )}
          </div>
        )}
        {facts.length > 0 && (
          <dl className="grid min-w-0 max-w-2xl grid-cols-2 content-start gap-x-4 gap-y-6 sm:gap-x-6 lg:pt-2">
            {facts.map((fact, i) => (
              <div key={i} className={cn('relative bg-sheet px-4 pb-4 pt-5 text-ink', i % 2 ? 'rotate-1' : '-rotate-1')}>
                <dt className="text-sm text-ink-muted">
                  <span aria-hidden="true" className="absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-2 bg-pop/80" />
                  {fact.label}
                </dt>
                <dd className="mt-0.5 font-semibold">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

/** School and work as pages of a wall calendar, oldest first, then the bio. */
export function CalendarWall() {
  const t = useT();
  const { language } = useLanguage();
  const { experiences, isLoading } = useProjectStore();
  const note = useListNote('journey');
  const [selected, setSelected] = useState<Experience | null>(null);
  const stops = journeyStops(experiences, language);

  return (
    <section id="journey" className="scroll-mt-20 bg-brand-deep py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <NightHeading title={t('Sekolah dan pengalaman', 'School and experience')} />
        {stops.length > 0 ? (
          <ol className="mt-12 sm:mt-16">
            {stops.map((stop, i) => (
              <CalendarStop
                key={stop.entry.id}
                stop={stop}
                index={i}
                last={i === stops.length - 1}
                onOpen={() => setSelected(stop.entry)}
              />
            ))}
          </ol>
        ) : (
          // While loading, about as tall as the pages, so the page does not jump when they arrive.
          <p
            role="status"
            className={cn(
              'mt-8 text-lg text-brand-soft',
              isLoading && 'min-h-[68rem] sm:min-h-[59rem] md:min-h-[52rem] lg:min-h-[34rem]',
            )}
          >
            {note}
          </p>
        )}
        <AboutMe />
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
/** Below `md` a row holds two or three, so the last two are left out there to keep every shelf full. */
const SHOWN_SMALL = 6;

/** The frame and the label under it start at the same line. */
const CELL_X = 'px-2.5 lg:px-5';

/** The title's link covers its whole cell. The focus ring does too, drawn inside the cell so nothing clips it. */
const CELL_LINK =
  'after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-[6px] focus-visible:after:outline-pop focus-visible:after:[outline-style:solid]';

/** One framed certificate standing on its shelf, with a label under the plank. */
function CabinetItem({
  cert,
  index,
  last,
  onOpen,
}: {
  cert: Certificate;
  index: number;
  last: boolean;
  onOpen: (cert: Certificate) => void;
}) {
  const { language } = useLanguage();
  const issuer = certificateIssuer(cert);
  const date = certificateDate(cert.year, language);

  return (
    <Reveal
      as="li"
      delay={index * 0.04}
      className={cn('group relative pb-3 pt-6 lg:pb-6 lg:pt-8', index >= SHOWN_SMALL && 'hidden md:block')}
    >
      <div className={CELL_X}>
        <div className="bg-sheet p-1 transition-transform duration-300 group-hover:-translate-y-1.5 group-active:translate-y-0 motion-reduce:transition-none lg:p-1.5">
          <CertificatePicture
            cert={cert}
            sizes="(min-width: 1152px) 219px, (min-width: 768px) 20vw, (min-width: 640px) 27vw, calc(50vw - 51px)"
            className="border-2 border-ink"
          />
        </div>
      </div>
      {/* The plank. Cells sit edge to edge, so a row makes one shelf; the last plank also covers an unfinished row. */}
      <div aria-hidden="true" className={cn('h-3 border-y-2 border-ink bg-sheet', last && 'w-[400%]')} />
      <div className={cn('break-words pt-3', CELL_X)}>
        <h3 className="font-body text-sm font-semibold leading-snug tracking-normal text-white group-hover:text-pop lg:text-base lg:leading-snug">
          <CertificateLink cert={cert} onOpen={onOpen} className={CELL_LINK}>
            {/* The clamp sits on the text: on the heading it could cut off the link's cover too. */}
            <span className="line-clamp-3">{certificateTitle(cert, language)}</span>
          </CertificateLink>
        </h3>
        {issuer && <p className="mt-1 text-sm text-brand-soft">{issuer}</p>}
        {date && <p className="mt-0.5 text-sm font-semibold tabular-nums text-pop">{date}</p>}
      </div>
    </Reveal>
  );
}

/** The newest certificates, framed on the shelves of a cabinet. */
export function CertificateCabinet() {
  const t = useT();
  const { certificates, isLoading } = useProjectStore();
  const note = useListNote('certificates');
  const certs = useMemo(() => sortCertificates(certificates), [certificates]);
  const { openCertificate, sheet } = useCertificateSheet(certs);
  const shown = certs.slice(0, SHOWN);

  return (
    <section id="certificates" className="scroll-mt-20 bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <NightHeading
          title={t('Sertifikat', 'Certificates')}
          sub={
            certs.length > 0
              ? t(`${certs.length} sertifikat, yang terbaru lebih dulu.`, `${certs.length} certificates, newest first.`)
              : undefined
          }
        />
        <div className="mt-12 overflow-hidden rounded-lg border-[3px] border-sheet bg-brand-deep">
          {shown.length > 0 ? (
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
              {shown.map((cert, i) => (
                <CabinetItem
                  key={cert.id}
                  cert={cert}
                  index={i}
                  last={i === shown.length - 1}
                  onOpen={openCertificate}
                />
              ))}
            </ul>
          ) : (
            // While loading, about as tall as the shelves plus the count above and the link below them.
            <p
              role="status"
              className={cn(
                'px-6 py-16 text-center text-lg text-brand-soft',
                isLoading && 'min-h-[60rem] sm:min-h-[43rem] lg:min-h-[48rem]',
              )}
            >
              {note}
            </p>
          )}
        </div>
        {certs.length > SHOWN_SMALL && (
          <Link
            href="/certificates"
            className={cn(
              'mt-8 inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-white',
              certs.length <= SHOWN && 'md:hidden',
            )}
          >
            <span className="underline decoration-pop decoration-2 underline-offset-4">
              {t(`Lihat semua ${certs.length} sertifikat`, `See all ${certs.length} certificates`)}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
      {sheet}
    </section>
  );
}
