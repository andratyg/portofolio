"use client";

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { m as motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Github } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { Reveal, useT } from '@/components/site/ui';
import { ZoomLink } from '@/components/site/zoom-link';
import { splitLead } from '@/components/sections/About';
import { CertificateSheet } from '@/components/sections/Certificates';
import { certificateTitle, certificateYear } from '@/lib/certificate';
import { resolveOwnerName, type Certificate, type Project } from '@/lib/types';
import { cn } from '@/lib/utils';

/** The first four-digit year in a period like "2021 - 2024", for sorting. */
const startYear = (value?: string) => Number(value?.match(/\d{4}/)?.[0] ?? 0);

/** Section heading for the record shop: a handwritten note in label amber over a large title. */
export function ShopHeading({ note, title, sub }: { note: string; title: string; sub?: string }) {
  return (
    <div className="max-w-3xl">
      <p className="font-hand text-2xl text-pop">{note}</p>
      <h2 className="mt-1 text-[clamp(2.25rem,5.5vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-white">
        {title}
      </h2>
      {sub && <p className="mt-4 max-w-xl text-lg text-brand-soft">{sub}</p>}
    </div>
  );
}

const TYPE_LABEL: Record<Project['type'], string> = { web: 'Web', ui: 'UI/UX', backend: 'Backend' };

const pick = (language: string, id?: string, en?: string) => (language === 'id' ? id || en : en || id) ?? '';

/* ------------------------------------------------------------------ */
/* The album crate                                                     */
/* ------------------------------------------------------------------ */

/** The album pulled out of the crate: the sleeve, with its record sliding out to the right. */
function PulledSleeve({ project, track, title }: { project: Project; track: string; title: string }) {
  const reduce = useReducedMotion();
  return (
    <div data-zoom-root className="relative mx-auto w-full max-w-[460px] pr-[18%]">
      <motion.span
        aria-hidden="true"
        initial={reduce ? false : { x: '-8%', rotate: -40 }}
        animate={{ x: '0%', rotate: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute right-0 top-[4%] grid aspect-square w-[92%] place-items-center rounded-full border-[3px] border-brand-soft/45 bg-ink"
      >
        <span className="absolute inset-[8%] rounded-full border border-sheet/25" />
        <span className="absolute inset-[16%] rounded-full border border-sheet/25" />
        <span className="absolute inset-[24%] rounded-full border border-sheet/25" />
        <span className="grid h-[30%] w-[30%] place-items-center rounded-full border-2 border-ink bg-pop font-display text-xs font-extrabold text-ink">
          {track}
        </span>
      </motion.span>
      <motion.div
        initial={reduce ? false : { y: 24, rotate: -2 }}
        animate={{ y: 0, rotate: -1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <ZoomLink
          href={`/projects/${project.id}`}
          image={project.imageUrl}
          tabIndex={-1}
          aria-hidden="true"
          data-zoom-source
          className="ink-box relative block aspect-square overflow-hidden bg-brand"
        >
          {project.imageUrl ? (
            <Image src={project.imageUrl} alt="" fill loading="lazy" sizes="(max-width: 1024px) 80vw, 400px" className="object-cover object-top" />
          ) : (
            <span className="absolute inset-0 grid place-items-center font-display text-7xl font-extrabold text-white/30">{title.slice(0, 2)}</span>
          )}
          <span className="absolute left-3 top-3 rounded-md border-2 border-ink bg-pop px-2 py-0.5 font-display text-sm font-extrabold tabular-nums text-ink">
            {track}
          </span>
        </ZoomLink>
      </motion.div>
    </div>
  );
}

/** The liner notes of the album in hand: what it is, the problem and answer, the credits, the links. */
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
          {track} · {TYPE_LABEL[project.type] ?? project.type}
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
          <p className="text-sm font-bold text-ink-muted">{t('Kredit', 'Credits')}</p>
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
          {t('Dengarkan ceritanya', 'Hear the story')}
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
            <button type="button" onClick={() => onStep(-1)} aria-label={t('Album sebelumnya', 'Previous album')} className={step}>
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => onStep(1)} aria-label={t('Album berikutnya', 'Next album')} className={step}>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * The work as albums standing in a crate. Picking one pulls it out: the sleeve
 * on the left, its liner notes on the right. Featured work stands at the front.
 */
export function AlbumCrate() {
  const t = useT();
  const { language } = useLanguage();
  const { play: sfx } = useAudioFX();
  const { projects } = useProjectStore();
  const items = useMemo(() => [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)), [projects]);
  const [active, setActive] = useState(0);
  const crateRef = useRef<HTMLUListElement>(null);
  if (items.length === 0) return null;

  const current = Math.min(active, items.length - 1);
  const project = items[current];
  const track = `A${current + 1}`;
  const title = pick(language, project.titleId, project.titleEn);

  const go = (index: number, focus = false) => {
    const next = (index + items.length) % items.length;
    if (next === current) return;
    sfx('tab');
    setActive(next);
    if (focus) crateRef.current?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
  };

  const onCrateKey = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight') go(current + 1, true);
    else if (event.key === 'ArrowLeft') go(current - 1, true);
    else return;
    event.preventDefault();
  };

  return (
    <section id="portfolio" className="scroll-mt-20 bg-brand-deep py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ShopHeading
          note={t('dari peti', 'from the crate')}
          title={t('Peti album', 'The album crate')}
          sub={t(
            `${items.length} album. Ambil satu dari peti untuk membaca catatan sampulnya.`,
            `${items.length} albums. Pull one out of the crate to read its liner notes.`,
          )}
        />

        <p className="sr-only" aria-live="polite">
          {t(`Album ${current + 1} dari ${items.length}: ${title}`, `Album ${current + 1} of ${items.length}: ${title}`)}
        </p>

        <div className="mt-12 grid items-stretch gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
          <div className="self-center">
            <PulledSleeve key={project.id} project={project} track={track} title={title} />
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

        {/* The crate: every sleeve stands in it, the one in hand is lifted out. */}
        {items.length > 1 && (
          <div className="mt-16">
            <p className="mb-3 text-sm font-semibold text-brand-soft">
              {t('Isi peti. Pilih sampulnya, atau pakai panah kiri dan kanan.', 'In the crate. Pick a sleeve, or use the left and right arrows.')}
            </p>
            <div className="relative">
              <ul
                ref={crateRef}
                onKeyDown={onCrateKey}
                className="flex items-end gap-3 overflow-x-auto px-4 pb-0 pt-8 [scrollbar-width:none] sm:gap-4 sm:px-6"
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
                        aria-label={`A${i + 1}: ${name}`}
                        className={cn(
                          'relative block h-32 w-28 overflow-hidden rounded-t-md border-2 border-b-0 border-ink bg-brand transition-transform duration-300 motion-reduce:transition-none sm:h-36 sm:w-32',
                          on ? '-translate-y-6' : 'translate-y-3 hover:translate-y-0',
                          i % 2 ? 'rotate-[1.5deg]' : '-rotate-[1.5deg]',
                        )}
                      >
                        {p.imageUrl ? (
                          <Image src={p.imageUrl} alt="" fill loading="lazy" sizes="128px" className="object-cover object-top" />
                        ) : (
                          <span className="absolute inset-0 grid place-items-center font-display text-3xl font-extrabold text-white/40">{name.slice(0, 2)}</span>
                        )}
                        <span
                          className={cn(
                            'absolute left-1.5 top-1.5 rounded border-2 border-ink px-1.5 font-display text-xs font-extrabold text-ink',
                            on ? 'bg-pop' : 'bg-sheet',
                          )}
                        >
                          A{i + 1}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {/* Front of the crate, covering the bottom of every sleeve */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-10 -mt-12 flex h-16 items-center justify-between rounded-b-xl border-2 border-ink bg-brand px-5 shadow-[6px_6px_0_rgb(var(--ink))]"
              >
                <span className="font-display text-sm font-extrabold uppercase tracking-[0.2em] text-brand-soft">Nara Records</span>
                <span className="font-display text-sm font-extrabold tabular-nums text-pop">
                  {current + 1}/{items.length}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* The back cover                                                      */
/* ------------------------------------------------------------------ */

/** A barcode drawn from the letters of a name, so it is the same on every render. */
function Barcode({ text }: { text: string }) {
  const bars = useMemo(() => {
    let x = 0;
    return [...text.replace(/\s/g, '')].flatMap((ch) => {
      const code = ch.charCodeAt(0);
      return [1 + (code % 3), 1 + ((code >> 2) % 2)].map((w, k) => {
        const bar = { x, w, k };
        x += w + 1 + (code % 2);
        return bar;
      });
    });
  }, [text]);
  const width = bars.length ? bars[bars.length - 1].x + 4 : 0;
  return (
    <svg viewBox={`0 0 ${width} 40`} className="h-10 w-auto" aria-hidden="true">
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y="0" width={b.w} height={b.k ? 34 : 40} className="fill-ink" />
      ))}
    </svg>
  );
}

/** About and the route as the back cover of a record: side A is the liner notes, side B the tracklist and credits. */
export function BackCover() {
  const t = useT();
  const { language } = useLanguage();
  const { profile, experiences, projects } = useProjectStore();
  const [open, setOpen] = useState(false);
  const name = resolveOwnerName(profile.name);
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

  return (
    <section id="journey" className="scroll-mt-20 bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ShopHeading note={t('dibalik sampulnya', 'flip the sleeve over')} title={t('Sampul belakang', 'The back cover')} />

        <div className="ink-box mt-12 bg-sheet text-ink">
          {/* Label strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-ink px-6 py-4 sm:px-10">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-pop font-display text-lg font-extrabold">
                N
              </span>
              <div>
                <p className="font-display font-extrabold leading-tight">Nara Records</p>
                <p className="text-sm text-ink-muted">{name}</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-ink-muted">{t('Direkam di Bogor, Jawa Barat', 'Recorded in Bogor, West Java')}</p>
          </div>

          <div className="grid lg:grid-cols-2">
            <div className="p-6 sm:p-10 lg:border-r-2 lg:border-ink">
              <p className={sideLabel}>{t('Sisi A · Tentang', 'Side A · About')}</p>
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
                      {open ? t('Tutup catatannya', 'Close the notes') : t('Baca catatan lengkapnya', 'Read the full notes')}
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
              <p className={sideLabel}>{t('Sisi B · Perjalanan', 'Side B · The route')}</p>
              {tracks.length > 0 ? (
                <ol className="mt-5">
                  {tracks.map((exp, i) => {
                    const title = pick(language, exp.titleId, exp.titleEn);
                    const description = language === 'id' ? exp.descriptionId : exp.descriptionEn;
                    return (
                      <Reveal as="li" key={exp.id} delay={i * 0.06} className="grid grid-cols-[2.5rem_1fr_auto] gap-x-3 border-b-2 border-line py-4 last:border-b-0">
                        <span className="pt-0.5 font-display font-extrabold tabular-nums text-ink-muted">B{i + 1}</span>
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-extrabold leading-tight">{title}</h3>
                          {exp.company && <p className="mt-0.5 text-ink-muted">{exp.company}</p>}
                          {description && <p className="mt-2 text-sm leading-relaxed">{description}</p>}
                        </div>
                        <span className="pt-1 text-right text-sm font-semibold tabular-nums">{exp.year}</span>
                      </Reveal>
                    );
                  })}
                </ol>
              ) : (
                <p className="mt-5 text-ink-muted">{t('Sisi ini masih kosong.', 'This side is still blank.')}</p>
              )}

              {instruments.length > 0 && (
                <div className="mt-10">
                  <p className={sideLabel}>{t('Instrumen', 'Instruments')}</p>
                  <p className="mt-1 text-sm text-ink-muted">{t('Angka di samping: dipakai di berapa karya.', 'The number: how many projects use it.')}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {instruments.map(([tech, n]) => (
                      <li key={tech} className="inline-flex items-center gap-2 rounded-full border-2 border-ink py-0.5 pl-3 pr-1 text-sm font-semibold">
                        {tech}
                        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-ink px-1.5 text-xs font-extrabold tabular-nums text-sheet">{n}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Bottom strip: the small print of a back cover */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-t-2 border-ink px-6 py-4 sm:px-10">
            <p className="max-w-sm text-sm text-ink-muted">
              {t(
                `${projects.length} karya di sisi depan, ${tracks.length} perhentian di sisi B. Putar keras-keras.`,
                `${projects.length} projects on the front, ${tracks.length} stops on side B. Play it loud.`,
              )}
            </p>
            <Barcode text={name} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* The tape rack                                                       */
/* ------------------------------------------------------------------ */

const FRONT = 8;

/** One certificate as a cassette: a paper label, two reels, and an amber strip holding the year. */
function Cassette({ cert, tilt, onOpen }: { cert: Certificate; tilt: boolean; onOpen: () => void }) {
  const { language } = useLanguage();
  const title = certificateTitle(cert, language);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className={cn('ink-box ink-press group flex h-full w-full flex-col bg-brand p-2.5 text-left', tilt ? 'rotate-[0.6deg]' : '-rotate-[0.6deg]')}
    >
      <span className="flex flex-1 flex-col rounded-[4px] border-2 border-ink bg-sheet text-ink">
        <span className="flex items-center justify-between gap-2 border-b-2 border-ink bg-pop px-3 py-1 font-display text-sm font-extrabold tabular-nums">
          <span>{certificateYear(cert.year)}</span>
          <span aria-hidden="true">A</span>
        </span>
        <span className="flex-1 px-3 pb-3 pt-2">
          <span className="line-clamp-3 block font-semibold leading-snug group-hover:underline">{title}</span>
          {cert.issuer && <span className="mt-1 block text-sm text-ink-muted">{cert.issuer}</span>}
        </span>
      </span>
      {/* The tape window, with its two reels */}
      <span aria-hidden="true" className="mx-auto mt-2.5 flex h-9 w-[70%] items-center justify-between rounded-full border-2 border-ink bg-brand-deep px-2">
        {[0, 1].map((k) => (
          <span
            key={k}
            className="grid h-6 w-6 place-items-center rounded-full border-2 border-ink bg-sheet transition-transform duration-700 group-hover:rotate-180 motion-reduce:transition-none"
          >
            <span className="h-2.5 w-0.5 bg-ink" />
          </span>
        ))}
      </span>
    </button>
  );
}

/**
 * Certificates on a tape rack: the newest face out on two shelves, the rest
 * stacked spine-out below. Any tape opens its certificate.
 */
export function CassetteRack() {
  const t = useT();
  const { language } = useLanguage();
  const { play: sfx } = useAudioFX();
  const { certificates } = useProjectStore();
  const [opened, setOpened] = useState<Certificate | null>(null);
  const rows = useMemo(() => [...certificates].sort((a, b) => startYear(b.year) - startYear(a.year)), [certificates]);
  if (rows.length === 0) return null;

  const open = (cert: Certificate) => {
    sfx('modal');
    setOpened(cert);
  };
  const front = rows.slice(0, FRONT);
  const shelves = [front.slice(0, 4), front.slice(4)].filter((s) => s.length > 0);
  const spines = rows.slice(FRONT);

  return (
    <section id="certificates" className="scroll-mt-20 bg-brand-deep py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ShopHeading
          note={t('dari rak kaset', 'off the tape rack')}
          title={t('Rak kaset', 'The tape rack')}
          sub={t(
            `${rows.length} sertifikat. Yang terbaru menghadap depan, sisanya berdiri di bawah. Ambil satu untuk membukanya.`,
            `${rows.length} certificates. The newest face out, the rest stand below. Take one to open it.`,
          )}
        />

        <div className="mt-12 space-y-10">
          {shelves.map((shelf, s) => (
            <div key={s}>
              <ul className="grid gap-6 px-1 sm:grid-cols-2 lg:grid-cols-4">
                {shelf.map((cert, i) => (
                  <Reveal as="li" key={cert.id} delay={i * 0.05}>
                    <Cassette cert={cert} tilt={(i + s) % 2 === 1} onOpen={() => open(cert)} />
                  </Reveal>
                ))}
              </ul>
              <div aria-hidden="true" className="mt-4 h-4 rounded-sm border-2 border-ink bg-brand shadow-[0_6px_0_rgb(var(--ink))]" />
            </div>
          ))}
        </div>

        {spines.length > 0 && (
          <div className="mt-14">
            <p className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-brand-soft">
              {t(`Berdiri di bawah · ${spines.length} kaset`, `Standing below · ${spines.length} tapes`)}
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
    </section>
  );
}
