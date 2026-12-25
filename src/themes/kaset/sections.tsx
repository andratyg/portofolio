"use client";

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { m as motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Award, ChevronLeft, ChevronRight, Github } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { Reveal, useT } from '@/components/site/ui';
import { ExperienceDetailDialog, ExperienceThumb } from '@/components/site/experience-dialog';
import { ZoomLink } from '@/components/site/zoom-link';
import { splitLead } from '@/components/sections/About';
import { CertificateSheet } from '@/components/sections/Certificates';
import { certificateTitle, certificateYear } from '@/lib/certificate';
import type { Certificate, Experience, Project } from '@/lib/types';
import { cn } from '@/lib/utils';

/** The first four-digit year in a period like "2021 - 2024", for sorting. */
const startYear = (value?: string) => Number(value?.match(/\d{4}/)?.[0] ?? 0);

/** The same plain sign style carries section titles through the garden. */
export function GardenHeading({ note, title, sub }: { note?: string; title: string; sub?: string }) {
  return (
    <div className="max-w-3xl border-l-[5px] border-pop bg-brand-deep/95 px-5 py-4 sm:px-7 sm:py-5">
      {note && <p className="font-hand text-2xl text-pop">{note}</p>}
      <h2 className={`${note ? 'mt-1 ' : ''}text-[clamp(2.25rem,5.5vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-white`}>
        {title}
      </h2>
      {sub && <p className="mt-4 max-w-xl text-lg text-brand-soft">{sub}</p>}
    </div>
  );
}

const TYPE_LABEL: Record<Project['type'], string> = { web: 'Web', ui: 'UI/UX', backend: 'Backend' };

const pick = (language: string, id?: string, en?: string) => (language === 'id' ? id || en : en || id) ?? '';

/* ------------------------------------------------------------------ */
/* Project display                                                     */
/* ------------------------------------------------------------------ */

/** A project image framed as a garden exhibition board. */
function ProjectDisplay({ project, track, title }: { project: Project; track: string; title: string }) {
  const reduce = useReducedMotion();
  return (
    <div data-zoom-root className="relative mx-auto w-full max-w-[500px] pb-6">
      <motion.div
        initial={reduce ? false : { y: 18, rotate: -1 }}
        animate={{ y: 0, rotate: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 border-[5px] border-ink bg-sheet p-2 shadow-ink-lg sm:p-3"
      >
        <div className="mb-2 flex items-center justify-between gap-3 px-0.5 text-ink">
          <span className="inline-flex h-8 min-w-8 items-center justify-center border-2 border-ink bg-pop px-2 font-display text-sm font-extrabold tabular-nums">
            {track}
          </span>
          <span className="font-code text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
            {TYPE_LABEL[project.type] ?? project.type}
          </span>
        </div>
        <ZoomLink
          href={`/projects/${project.id}`}
          image={project.imageUrl}
          tabIndex={-1}
          aria-hidden="true"
          data-zoom-source
          className="relative block aspect-[4/3] overflow-hidden border-2 border-ink bg-brand"
        >
          {project.imageUrl ? (
            <Image src={project.imageUrl} alt="" fill loading="lazy" sizes="(max-width: 1024px) 80vw, 400px" className="object-cover object-top" />
          ) : (
            <span className="absolute inset-0 grid place-items-center font-display text-7xl font-extrabold text-white/30">{title.slice(0, 2)}</span>
          )}
        </ZoomLink>
      </motion.div>
      <div aria-hidden="true" className="absolute bottom-0 left-[8%] right-[8%] h-7 border-x-2 border-b-2 border-ink bg-brand" />
    </div>
  );
}

/** The selected project's details, problem, solution, technologies and links. */
function LinerNotes({ project, track, title, index, total, onStep }: {
  project: Project;
  track: string;
  title: string;
  index: number;
  total: number;
  onStep: (delta: number) => void;
}) {
  const t = useT();
  const { language } = useLanguage();
  const description = pick(language, project.shortDescriptionId, project.shortDescriptionEn);
  const problem = pick(language, project.problemId, project.problemEn);
  const solution = pick(language, project.solutionId, project.solutionEn);
  const href = `/projects/${project.id}`;
  const step = 'ink-press grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-sheet text-ink';

  return (
    <div className="ink-box flex h-full flex-col bg-sheet p-6 text-ink sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-ink-muted">
          {TYPE_LABEL[project.type] ?? project.type}
          {project.featured && <span className="ml-2 rounded-sm bg-pop px-1.5 py-0.5 text-ink">{t('Andalan', 'Pick')}</span>}
        </p>
        <p className="text-sm font-semibold tabular-nums text-ink-muted">
          {index + 1} / {total}
        </p>
      </div>

      <h3 className="mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">
        <ZoomLink href={href} image={project.imageUrl} className="hover:underline hover:decoration-pop hover:decoration-4">
          {title}
        </ZoomLink>
      </h3>
      {description && <p className="mt-3 leading-relaxed">{description}</p>}

      {(problem || solution) && (
        <dl className="mt-5 grid gap-4 border-y-2 border-line py-4 sm:grid-cols-2">
          {problem && (
            <div>
              <dt className="text-sm font-bold text-ink-muted">{t('Masalahnya', 'The problem')}</dt>
              <dd className="mt-1 line-clamp-4 text-sm leading-relaxed">{problem}</dd>
            </div>
          )}
          {solution && (
            <div>
              <dt className="text-sm font-bold text-ink-muted">{t('Jawabannya', 'The answer')}</dt>
              <dd className="mt-1 line-clamp-4 text-sm leading-relaxed">{solution}</dd>
            </div>
          )}
        </dl>
      )}

      {project.technologies?.length > 0 && (
        <div className="mt-5">
          <p className="text-sm font-bold text-ink-muted">{t('Teknologi', 'Built with')}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <li key={tech} className="rounded-full border-2 border-ink px-3 py-0.5 text-sm font-semibold">
                {tech}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-7">
        <ZoomLink
          href={href}
          image={project.imageUrl}
          className="ink-press inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-ink bg-pop px-5 font-display font-extrabold text-ink"
        >
          {t('Lihat detailnya', 'See the details')}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </ZoomLink>
        {project.demoUrl && (
          <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1 font-semibold underline decoration-2 underline-offset-4">
            {t('Coba demonya', 'Try the demo')}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
        {project.githubUrl && (
          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4">
            <Github className="h-4 w-4" aria-hidden="true" />
            {t('Kodenya', 'The code')}
          </a>
        )}
        {total > 1 && (
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={() => onStep(-1)} aria-label={t('Karya sebelumnya', 'Previous project')} className={step}>
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => onStep(1)} aria-label={t('Karya berikutnya', 'Next project')} className={step}>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Project images sit on a garden exhibition board. Featured work appears first.
 */
export function ProjectGarden({
  onActiveChange,
  embedded = false,
}: {
  onActiveChange?: (index: number) => void;
  embedded?: boolean;
}) {
  const t = useT();
  const { language } = useLanguage();
  const { play: sfx } = useAudioFX();
  const { projects } = useProjectStore();
  const items = useMemo(() => [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)), [projects]);
  const [active, setActive] = useState(0);
  const crateRef = useRef<HTMLUListElement>(null);
  const Wrapper = embedded ? 'div' : 'section';
  const wrapperProps = embedded
    ? { className: 'relative z-10 bg-transparent py-2' }
    : { id: 'portfolio', className: 'relative z-10 min-h-[92svh] scroll-mt-20 bg-transparent py-24 sm:py-32' };
  const containerClass = embedded ? 'mx-auto max-w-6xl' : 'mx-auto max-w-6xl px-4 sm:px-6';

  if (items.length === 0) {
    return (
      <Wrapper {...wrapperProps}>
        <div className={containerClass}>
          {embedded ? (
            <p className="text-sm text-brand-soft">
              {t('Daftar lengkap karya dapat dibuka di halaman proyek.', 'The full project list is available on the projects page.')}
            </p>
          ) : (
            <GardenHeading title={t('Karya', 'Work')} sub={t('Daftar lengkap karya dapat dibuka di halaman proyek.', 'The full project list is available on the projects page.')} />
          )}
          <Link href="/projects" className={cn(embedded ? 'mt-5' : 'mt-10', 'inline-flex min-h-[48px] items-center gap-2 border-2 border-ink bg-pop px-5 font-display font-extrabold text-ink')}>
            {t('Lihat semua karya', 'View all projects')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Wrapper>
    );
  }

  const current = Math.min(active, items.length - 1);
  const project = items[current];
  const track = String(current + 1).padStart(2, '0');
  const title = pick(language, project.titleId, project.titleEn);

  const go = (index: number, focus = false) => {
    const next = (index + items.length) % items.length;
    if (next === current) return;
    sfx('tab');
    setActive(next);
    onActiveChange?.(next);
    if (focus) crateRef.current?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
  };

  const onCrateKey = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight') go(current + 1, true);
    else if (event.key === 'ArrowLeft') go(current - 1, true);
    else return;
    event.preventDefault();
  };

  return (
    <Wrapper {...wrapperProps}>
      <div className={containerClass}>
        {embedded ? (
          <p className="font-code text-xs font-bold uppercase tracking-[0.14em] text-brand-soft">
            {t(`${items.length} karya`, `${items.length} projects`)}
          </p>
        ) : (
          <GardenHeading title={t('Karya', 'Work')} sub={t(`${items.length} karya.`, `${items.length} projects.`)} />
        )}

        <p className="sr-only" aria-live="polite">
          {t(`Karya ${current + 1} dari ${items.length}: ${title}`, `Project ${current + 1} of ${items.length}: ${title}`)}
        </p>

        <div className={cn(embedded ? 'mt-4' : 'mt-12', 'grid items-stretch gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12')}>
          <div className="self-center">
            <ProjectDisplay key={project.id} project={project} track={track} title={title} />
          </div>
          <LinerNotes
            project={project}
            track={track}
            title={title}
            index={current}
            total={items.length}
            onStep={(delta) => go(current + delta)}
          />
        </div>

        {/* Every project as a small cover; the one shown above is outlined. */}
        {items.length > 1 && (
          <ul
            ref={crateRef}
            onKeyDown={onCrateKey}
            className={cn(embedded ? 'mt-6' : 'mt-12', 'flex gap-3 overflow-x-auto pb-2 pt-1 [scrollbar-width:none] sm:gap-4')}
          >
            {items.map((p, i) => {
              const name = pick(language, p.titleId, p.titleEn);
              const on = i === current;
              return (
                <li key={p.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-pressed={on}
                    aria-label={name}
                    className={cn(
                      'relative block aspect-square w-24 overflow-hidden rounded-md border-2 bg-brand transition-[transform,border-color] duration-200 motion-reduce:transition-none sm:w-28',
                      on ? '-translate-y-1 border-pop' : 'border-ink opacity-80 hover:opacity-100',
                    )}
                  >
                    {p.imageUrl ? (
                      <Image src={p.imageUrl} alt="" fill loading="lazy" sizes="112px" className="object-cover object-top" />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center font-display text-2xl font-extrabold text-white/40">{name.slice(0, 2)}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Wrapper>
  );
}

/* ------------------------------------------------------------------ */
/* Journey terrace                                                     */
/* ------------------------------------------------------------------ */

/** Profile, experience and technologies as the garden's quiet terrace. */
export function JourneyTerrace({ embedded = false }: { embedded?: boolean }) {
  const t = useT();
  const { language } = useLanguage();
  const { profile, experiences, projects } = useProjectStore();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Experience | null>(null);
  const bio = ((language === 'id' ? profile.aboutMeId : profile.aboutMeEn) ?? '').trim();
  const [lead, rest] = splitLead(bio);
  const longRest = rest.length > 360;

  const facts = ([1, 2, 3, 4] as const)
    .map((n) => {
      const p = profile as unknown as Record<string, string | undefined>;
      return {
        label: language === 'id' ? p[`highlight${n}LabelId`] : p[`highlight${n}LabelEn`],
        value: language === 'id' ? p[`highlight${n}ValueId`] : p[`highlight${n}ValueEn`],
      };
    })
    .filter((f): f is { label: string; value: string } => Boolean(f.label && f.value));

  const tracks = useMemo(() => [...experiences].sort((a, b) => startYear(b.year) - startYear(a.year)), [experiences]);

  // The tools behind the work, counted from the projects themselves.
  const instruments = useMemo(() => {
    const count = new Map<string, number>();
    projects.forEach((p) => p.technologies?.forEach((tech) => count.set(tech, (count.get(tech) ?? 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 12);
  }, [projects]);

  const sideLabel = 'font-display text-sm font-extrabold uppercase tracking-[0.12em] text-ink-muted';
  const Wrapper = embedded ? 'div' : 'section';
  const wrapperProps = embedded
    ? { className: 'relative z-10 bg-transparent py-2' }
    : { id: 'journey', className: 'relative z-10 min-h-[92svh] scroll-mt-20 bg-transparent py-24 sm:py-32' };
  const containerClass = embedded ? 'mx-auto max-w-6xl' : 'mx-auto max-w-6xl px-4 sm:px-6';

  return (
    <Wrapper {...wrapperProps}>
      <div className={containerClass}>
        {embedded ? (
          <p className="font-code text-xs font-bold uppercase tracking-[0.14em] text-brand-soft">
            {t('Tentang, riwayat, & teknologi', 'About, history & tools')}
          </p>
        ) : (
          <GardenHeading title={t('Tentang dan riwayat', 'About and history')} />
        )}

        <div className={cn('ink-box bg-sheet text-ink', embedded ? 'mt-4' : 'mt-12')}>
          <div className="grid lg:grid-cols-2">
            <div className="p-6 sm:p-10 lg:border-r-2 lg:border-ink">
              <p className={sideLabel}>{t('Tentang saya', 'About me')}</p>
              {lead && <p className="mt-5 text-2xl font-semibold leading-snug sm:text-[1.75rem]">{lead}</p>}
              {rest && (
                <>
                  <p id="liner-rest" className={cn('mt-5 leading-relaxed text-ink-muted', longRest && !open && 'line-clamp-5')}>
                    {rest}
                  </p>
                  {longRest && (
                    <button
                      type="button"
                      onClick={() => setOpen((v) => !v)}
                      aria-expanded={open}
                      aria-controls="liner-rest"
                      className="mt-2 min-h-[44px] font-display font-extrabold underline decoration-pop decoration-[3px] underline-offset-4"
                    >
                      {open ? t('Tutup', 'Show less') : t('Baca selengkapnya', 'Read more')}
                    </button>
                  )}
                </>
              )}
              {facts.length > 0 && (
                <dl className="mt-8 divide-y-2 divide-line border-y-2 border-line">
                  {facts.map((f) => (
                    <div key={f.label} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                      <dt className="text-sm text-ink-muted">{f.label}</dt>
                      <dd className="font-semibold">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div className="border-t-2 border-ink p-6 sm:p-10 lg:border-t-0">
              <p className={sideLabel}>{t('Riwayat', 'History')}</p>
              {tracks.length > 0 ? (
                <ol className="mt-5">
                  {tracks.map((exp, i) => {
                    const title = pick(language, exp.titleId, exp.titleEn);
                    const description = language === 'id' ? exp.descriptionId : exp.descriptionEn;
                    const row = (
                      <button
                        type="button"
                        onClick={() => setSelected(exp)}
                        aria-haspopup="dialog"
                        className="flex min-h-[44px] w-full cursor-pointer items-start gap-4 px-2 py-4 text-left transition-colors hover:bg-brand-soft/30 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
                      >
                        <ExperienceThumb exp={exp} className="h-12 w-12" />
                        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] gap-x-4">
                          <span className="min-w-0">
                            <span className="block font-display text-lg font-extrabold leading-tight">{title}</span>
                            {exp.company && <span className="mt-0.5 block text-ink-muted">{exp.company}</span>}
                            {description && <span className="mt-2 block text-sm leading-relaxed">{description}</span>}
                            <span className="mt-2 inline-block text-sm font-semibold underline decoration-2 underline-offset-4">
                              {t('Lihat detail', 'View details')}
                            </span>
                          </span>
                          <span className="pt-1 text-right text-sm font-semibold tabular-nums">{exp.year}</span>
                        </span>
                      </button>
                    );
                    if (embedded) {
                      return (
                        <li key={exp.id} className="border-b-2 border-line last:border-b-0">
                          {row}
                        </li>
                      );
                    }
                    return (
                      <Reveal as="li" key={exp.id} delay={i * 0.06} className="border-b-2 border-line last:border-b-0">
                        {row}
                      </Reveal>
                    );
                  })}
                </ol>
              ) : (
                <p className="mt-5 text-ink-muted">{t('Belum ada riwayat.', 'No entries yet.')}</p>
              )}

              {instruments.length > 0 && (
                <div className="mt-10">
                  <p className={sideLabel}>{t('Teknologi yang sering saya pakai', 'Tools I use most')}</p>
                                    <ul className="mt-4 flex flex-wrap gap-2">
                    {instruments.map(([tech, n]) => (
                      <li key={tech} className="inline-flex items-center gap-2 rounded-full border-2 border-ink py-0.5 pl-3 pr-1 text-sm font-semibold">
                        {tech}
                        <span
                          title={t(`Dipakai di ${n} karya`, `Used in ${n} project${n > 1 ? 's' : ''}`)}
                          className="grid h-6 min-w-6 place-items-center rounded-full bg-ink px-1.5 text-xs font-extrabold tabular-nums text-sheet"
                        >
                          {n}
                          <span className="sr-only">{t(' karya', ' projects')}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
      <ExperienceDetailDialog
        experience={selected}
        open={Boolean(selected)}
        onOpenChange={(open) => { if (!open) setSelected(null); }}
      />
    </Wrapper>
  );
}

/* ------------------------------------------------------------------ */
/* Certificate plaques                                                 */
/* ------------------------------------------------------------------ */

const FRONT = 8;

/** A certificate plaque in a warm paper frame. */
function CertificatePlaque({ cert, tilt, onOpen }: { cert: Certificate; tilt: boolean; onOpen: () => void }) {
  const { language } = useLanguage();
  const title = certificateTitle(cert, language);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className={cn('ink-box ink-press group relative flex min-h-[220px] h-full w-full flex-col overflow-hidden bg-sheet p-4 text-left text-ink', tilt ? 'rotate-[0.35deg]' : '-rotate-[0.35deg]')}
    >
      <span aria-hidden="true" className="absolute right-0 top-0 h-2 w-full bg-pop" />
      <span className="flex items-center gap-3 border-b-2 border-line pb-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center border-2 border-ink bg-pop"><Award className="h-6 w-6" aria-hidden="true" /></span>
        <span className="font-display text-sm font-extrabold tabular-nums">{certificateYear(cert.year)}</span>
      </span>
      <span className="mt-3 line-clamp-3 font-display text-lg font-extrabold leading-snug group-hover:underline">{title}</span>
      {cert.issuer && <span className="mt-auto pt-3 text-sm text-ink-muted">{cert.issuer}</span>}
    </button>
  );
}

/**
 * Recent certificates appear as plaques. Each one opens the shared detail sheet.
 */
export function CertificateGarden({ embedded = false }: { embedded?: boolean }) {
  const t = useT();
  const { language } = useLanguage();
  const { play: sfx } = useAudioFX();
  const { certificates } = useProjectStore();
  const [opened, setOpened] = useState<Certificate | null>(null);
  const rows = useMemo(() => [...certificates].sort((a, b) => startYear(b.year) - startYear(a.year)), [certificates]);
  const Wrapper = embedded ? 'div' : 'section';
  const wrapperProps = embedded
    ? { className: 'relative z-10 bg-transparent py-2' }
    : { id: 'certificates', className: 'relative z-10 min-h-[92svh] scroll-mt-20 bg-transparent py-24 sm:py-32' };
  const containerClass = embedded ? 'mx-auto max-w-6xl' : 'mx-auto max-w-6xl px-4 sm:px-6';

  if (rows.length === 0) {
    return (
      <Wrapper {...wrapperProps}>
        <div className={containerClass}>
          {embedded ? (
            <p className="text-sm text-brand-soft">
              {t('Daftar sertifikat lengkap dapat dibuka di halamannya.', 'The full certificate list is available on its page.')}
            </p>
          ) : (
            <GardenHeading title={t('Sertifikat', 'Certificates')} sub={t('Daftar sertifikat lengkap dapat dibuka di halamannya.', 'The full certificate list is available on its page.')} />
          )}
          <Link href="/certificates" className={cn(embedded ? 'mt-5' : 'mt-10', 'inline-flex min-h-[48px] items-center gap-2 border-2 border-ink bg-pop px-5 font-display font-extrabold text-ink')}>
            {t('Lihat semua sertifikat', 'View all certificates')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Wrapper>
    );
  }

  const open = (cert: Certificate) => {
    sfx('modal');
    setOpened(cert);
  };
  const front = rows.slice(0, FRONT);
  const shelves = [front.slice(0, 4), front.slice(4)].filter((s) => s.length > 0);
  const spines = rows.slice(FRONT);

  return (
    <Wrapper {...wrapperProps}>
      <div className={containerClass}>
        {embedded ? (
          <p className="font-code text-xs font-bold uppercase tracking-[0.14em] text-brand-soft">
            {t(`${rows.length} sertifikat, yang terbaru lebih dulu`, `${rows.length} certificates, newest first`)}
          </p>
        ) : (
          <GardenHeading
            title={t('Sertifikat', 'Certificates')}
            sub={t(`${rows.length} sertifikat, yang terbaru lebih dulu.`, `${rows.length} certificates, newest first.`)}
          />
        )}

        <div className={cn(embedded ? 'mt-4 space-y-8' : 'mt-12 space-y-10')}>
          {shelves.map((shelf, s) => (
            <div key={s}>
              <ul className="grid gap-6 px-1 sm:grid-cols-2 lg:grid-cols-4">
                {shelf.map((cert, i) => {
                  const plaque = <CertificatePlaque cert={cert} tilt={(i + s) % 2 === 1} onOpen={() => open(cert)} />;
                  if (embedded) {
                    return <li key={cert.id}>{plaque}</li>;
                  }
                  return (
                    <Reveal as="li" key={cert.id} delay={i * 0.05}>
                      {plaque}
                    </Reveal>
                  );
                })}
              </ul>
              <div aria-hidden="true" className="mt-4 h-4 border-2 border-ink bg-brand shadow-[0_6px_0_rgb(var(--ink))]" />
            </div>
          ))}
        </div>

        {spines.length > 0 && (
          <div className={embedded ? 'mt-10' : 'mt-14'}>
            <p className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-brand-soft">
              {t(`Lainnya · ${spines.length} sertifikat`, `More · ${spines.length} certificates`)}
            </p>
            <ul className="mt-4 border-2 border-ink">
              {spines.map((cert, i) => (
                <li key={cert.id} className="border-b-2 border-ink last:border-b-0">
                  <button
                    type="button"
                    onClick={() => open(cert)}
                    aria-haspopup="dialog"
                    className={cn(
                      'group flex min-h-[48px] w-full items-center gap-3 px-3 text-left text-ink transition-[padding] duration-200 hover:pl-5 motion-reduce:transition-none',
                      i % 2 ? 'bg-brand-soft' : 'bg-sheet',
                    )}
                  >
                    <span className="shrink-0 rounded-sm border-2 border-ink bg-pop px-1.5 font-display text-sm font-extrabold tabular-nums">
                      {certificateYear(cert.year)}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-semibold group-hover:underline">{certificateTitle(cert, language)}</span>
                    {cert.issuer && <span className="hidden shrink-0 text-sm text-ink-muted sm:block">{cert.issuer}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link href="/certificates" className="mt-10 inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-white">
          <span className="underline decoration-pop decoration-2 underline-offset-4">
            {t('Buka halaman semua sertifikat', 'Open the page with every certificate')}
          </span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <CertificateSheet cert={opened} onClose={() => setOpened(null)} />
    </Wrapper>
  );
}
