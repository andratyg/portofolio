"use client";

import React, { useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Reveal, useT } from '@/components/site/ui';
import { ZoomLink } from '@/components/site/zoom-link';
import { splitLead } from '@/components/sections/About';
import { certificatePath, certificateTitle, certificateYear } from '@/lib/certificate';
import type { Project } from '@/lib/types';
import { cn } from '@/lib/utils';

/** The first four-digit year in a period like "2021 - 2024", for sorting. */
const startYear = (value?: string) => Number(value?.match(/\d{4}/)?.[0] ?? 0);

/** Section heading for the record shop: a handwritten note in label amber over a large title. */
function ShopHeading({ note, title, sub }: { note: string; title: string; sub?: string }) {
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

/** One project as an album: a square sleeve with the record peeking out, sliding further on hover. */
function Album({ project, track }: { project: Project; track: string }) {
  const t = useT();
  const { language } = useLanguage();
  const title = language === 'id' ? project.titleId || project.titleEn : project.titleEn || project.titleId;
  const description =
    language === 'id'
      ? project.shortDescriptionId || project.shortDescriptionEn
      : project.shortDescriptionEn || project.shortDescriptionId;
  const href = `/projects/${project.id}`;

  return (
    <li data-zoom-root className="group">
      <div className="relative pr-[14%]">
        {/* The record, behind the sleeve */}
        <span
          aria-hidden="true"
          className="absolute right-0 top-[4%] grid aspect-square w-[92%] place-items-center rounded-full border-[3px] border-brand-soft/45 bg-ink transition-transform duration-500 group-hover:translate-x-[10%] group-hover:rotate-45 motion-reduce:transition-none"
        >
          <span className="absolute inset-[8%] rounded-full border border-sheet/25" />
          <span className="absolute inset-[16%] rounded-full border border-sheet/25" />
          <span className="absolute inset-[24%] rounded-full border border-sheet/25" />
          <span className="h-[30%] w-[30%] rounded-full border-2 border-ink bg-pop" />
        </span>
        <ZoomLink
          href={href}
          image={project.imageUrl}
          tabIndex={-1}
          aria-hidden="true"
          data-zoom-source
          className="ink-box relative block aspect-square overflow-hidden bg-brand-deep transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none"
        >
          {project.imageUrl ? (
            <Image src={project.imageUrl} alt="" fill loading="lazy" sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 320px" className="object-cover object-top" />
          ) : (
            <span className="absolute inset-0 grid place-items-center font-display text-6xl font-extrabold text-white/30">{title.slice(0, 2)}</span>
          )}
          <span className="absolute left-3 top-3 rounded-md border-2 border-ink bg-pop px-2 py-0.5 font-display text-sm font-extrabold tabular-nums text-ink">
            {track}
          </span>
        </ZoomLink>
      </div>

      <div className="mt-6">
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
          <span className="underline decoration-pop decoration-2 underline-offset-4">{t('Dengarkan ceritanya', 'Hear the story')}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </ZoomLink>
      </div>
    </li>
  );
}

/** The work as albums in a crate, featured first, numbered like tracks. */
export function AlbumCrate() {
  const t = useT();
  const { projects } = useProjectStore();
  const items = useMemo(() => [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)), [projects]);
  if (items.length === 0) return null;

  return (
    <section id="portfolio" className="scroll-mt-20 bg-brand-deep py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ShopHeading
          note={t('dari peti', 'from the crate')}
          title={t('Peti album', 'The album crate')}
          sub={t(`${items.length} album. Tiap sampul satu karya.`, `${items.length} albums. Every sleeve is one project.`)}
        />
        <ul className="mt-14 grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <Album key={p.id} project={p} track={`A${i + 1}`} />
          ))}
        </ul>
      </div>
    </section>
  );
}

/** About and the route as the back cover of a record: side A is the liner notes, side B the tracklist. */
export function BackCover() {
  const t = useT();
  const { language } = useLanguage();
  const { profile, experiences } = useProjectStore();
  const bio = ((language === 'id' ? profile.aboutMeId : profile.aboutMeEn) ?? '').trim();
  const [lead, rest] = splitLead(bio);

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

  return (
    <section id="journey" className="scroll-mt-20 bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ShopHeading note={t('dibalik sampulnya', 'flip the sleeve over')} title={t('Sampul belakang', 'The back cover')} />

        <div className="ink-box mt-12 grid bg-sheet text-ink lg:grid-cols-2">
          <div className="p-6 sm:p-10 lg:border-r-2 lg:border-ink">
            <p className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-ink-muted">{t('Sisi A · Tentang', 'Side A · About')}</p>
            {lead && <p className="mt-5 text-2xl font-semibold leading-snug sm:text-[1.75rem]">{lead}</p>}
            {rest && <p className="mt-5 leading-relaxed text-ink-muted">{rest}</p>}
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
            <p className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-ink-muted">{t('Sisi B · Perjalanan', 'Side B · The route')}</p>
            {tracks.length > 0 ? (
              <ol className="mt-5">
                {tracks.map((exp, i) => {
                  const title = language === 'id' ? exp.titleId || exp.titleEn : exp.titleEn || exp.titleId;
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
          </div>
        </div>
      </div>
    </section>
  );
}

const SHOWN = 8;

/** Certificates as cassettes: a paper label, two reels, and an amber strip holding the year. */
export function CassetteRack() {
  const t = useT();
  const { language } = useLanguage();
  const { certificates } = useProjectStore();
  const rows = useMemo(() => [...certificates].sort((a, b) => startYear(b.year) - startYear(a.year)), [certificates]);
  if (rows.length === 0) return null;

  return (
    <section id="certificates" className="scroll-mt-20 bg-brand-deep py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ShopHeading
          note={t('dari rak kaset', 'off the tape rack')}
          title={t('Rak kaset', 'The tape rack')}
          sub={t(`${rows.length} sertifikat, yang terbaru di depan.`, `${rows.length} certificates, the newest at the front.`)}
        />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {rows.slice(0, SHOWN).map((cert, i) => (
            <Reveal as="li" key={cert.id} delay={Math.min(i, 6) * 0.04}>
              <Link
                href={certificatePath(cert)}
                className={cn('ink-box ink-press group flex h-full flex-col bg-brand p-2.5', i % 2 ? 'rotate-[0.6deg]' : '-rotate-[0.6deg]')}
              >
                <span className="flex flex-1 flex-col rounded-[4px] border-2 border-ink bg-sheet text-ink">
                  <span className="flex items-center justify-between gap-2 border-b-2 border-ink bg-pop px-3 py-1 font-display text-sm font-extrabold tabular-nums">
                    <span>{certificateYear(cert.year)}</span>
                    <span aria-hidden="true">A</span>
                  </span>
                  <span className="flex-1 px-3 pb-3 pt-2">
                    <span className="line-clamp-3 block font-semibold leading-snug group-hover:underline">{certificateTitle(cert, language)}</span>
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
              </Link>
            </Reveal>
          ))}
        </ul>
        {rows.length > SHOWN && (
          <Link href="/certificates" className="mt-10 inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-white">
            <span className="underline decoration-pop decoration-2 underline-offset-4">
              {t(`Lihat semua ${rows.length} sertifikat`, `See all ${rows.length} certificates`)}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}
