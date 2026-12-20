"use client";

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Reveal, useT } from '@/components/site/ui';
import { ExperienceDetailDialog, ExperienceThumb } from '@/components/site/experience-dialog';
import { ZoomLink } from '@/components/site/zoom-link';
import { splitLead } from '@/components/sections/About';
import { certificatePath, certificateTitle, certificateYear } from '@/lib/certificate';
import type { Experience, Project } from '@/lib/types';
import { cn } from '@/lib/utils';
import { startYear } from './room';

/** Section heading for the night room: a handwritten note in lamp yellow over a large title. */
function NightHeading({ note, title, sub }: { note?: string; title: string; sub?: string }) {
  return (
    <div className="max-w-3xl">
      {note && <p className="font-hand text-2xl text-pop">{note}</p>}
      <h2 className={`${note ? 'mt-1 ' : ''}text-[clamp(2.25rem,5.5vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-white`}>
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

/** About as notes on the wall, and the route as pages torn off a calendar, newest first. */
export function CalendarWall() {
  const t = useT();
  const { language } = useLanguage();
  const { profile, experiences } = useProjectStore();
  const [selected, setSelected] = useState<Experience | null>(null);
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

  const pages = useMemo(() => [...experiences].sort((a, b) => startYear(b.year) - startYear(a.year)), [experiences]);

  return (
    <section id="journey" className="scroll-mt-20 bg-brand-deep py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <NightHeading title={t('Tentang dan riwayat', 'About and route')} />

        <div className="mt-12 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {lead && <p className="text-2xl font-semibold leading-snug text-white sm:text-[1.75rem]">{lead}</p>}
            {rest && <p className="mt-6 text-lg leading-relaxed text-brand-soft first:mt-0">{rest}</p>}
            {facts.length > 0 && (
              <dl className="mt-12 grid gap-6 sm:grid-cols-2">
                {facts.map((f, i) => (
                  <div key={f.label} className={cn('relative bg-sheet px-4 pb-4 pt-5 text-ink', i % 2 ? 'rotate-1' : '-rotate-1')}>
                    <span aria-hidden="true" className="absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-2 bg-pop/80" />
                    <dt className="text-sm text-ink-muted">{f.label}</dt>
                    <dd className="mt-0.5 font-semibold">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {pages.length > 0 && (
            <ol className="grid content-start gap-6 sm:grid-cols-2 lg:col-span-7">
              {pages.map((exp, i) => (
                <Reveal as="li" key={exp.id} delay={i * 0.06} className="ink-box flex flex-col overflow-hidden bg-sheet text-ink">
                  <div aria-hidden="true" className="flex justify-center gap-12 border-b-2 border-ink bg-pop py-2">
                    <span className="h-3 w-3 rounded-full border-2 border-ink bg-brand-deep" />
                    <span className="h-3 w-3 rounded-full border-2 border-ink bg-brand-deep" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(exp)}
                    aria-haspopup="dialog"
                    className="flex min-h-[44px] w-full flex-1 cursor-pointer flex-col p-5 text-left transition-colors hover:bg-brand-soft/25 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                  >
                    <ExperienceThumb exp={exp} className="mb-3 h-12 w-12" />
                    <span className="block font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold leading-none tracking-[-0.04em] tabular-nums">{exp.year}</span>
                    <span className="mt-4 block font-display text-xl font-extrabold leading-tight">
                      {language === 'id' ? exp.titleId || exp.titleEn : exp.titleEn || exp.titleId}
                    </span>
                    {exp.company && <span className="mt-1 block text-ink-muted">{exp.company}</span>}
                    {(language === 'id' ? exp.descriptionId : exp.descriptionEn) && (
                      <span className="mt-3 block text-sm leading-relaxed">{language === 'id' ? exp.descriptionId : exp.descriptionEn}</span>
                    )}
                    <span className="mt-auto pt-4 text-sm font-semibold underline decoration-2 underline-offset-4">
                      {t('Lihat detail', 'View details')}
                    </span>
                  </button>
                </Reveal>
              ))}
            </ol>
          )}
        </div>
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

/** Certificates in a cabinet: the newest eight, each with a medal holding its year. */
export function CertificateCabinet() {
  const t = useT();
  const { language } = useLanguage();
  const { certificates } = useProjectStore();
  const rows = useMemo(() => [...certificates].sort((a, b) => startYear(b.year) - startYear(a.year)), [certificates]);
  if (rows.length === 0) return null;

  return (
    <section id="certificates" className="scroll-mt-20 bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <NightHeading
          title={t('Sertifikat', 'Certificates')}
          sub={t(`${rows.length} sertifikat, yang terbaru lebih dulu.`, `${rows.length} certificates, newest first.`)}
        />
        <div className="mt-12 rounded-lg border-[3px] border-sheet bg-brand-deep px-3 sm:px-5">
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4">
            {rows.slice(0, SHOWN).map((cert, i) => (
              <Reveal as="li" key={cert.id} delay={Math.min(i, 6) * 0.04} className="border-b-[3px] border-sheet/30">
                <Link href={certificatePath(cert)} className="group flex h-full min-h-[44px] gap-4 px-2 py-6">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-ink bg-pop font-display text-sm font-extrabold tabular-nums text-ink transition-transform duration-300 group-hover:rotate-12 motion-reduce:transition-none">
                    {certificateYear(cert.year)}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug text-white group-hover:text-pop">{certificateTitle(cert, language)}</span>
                    {cert.issuer && <span className="mt-1 block text-sm text-brand-soft">{cert.issuer}</span>}
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
        {rows.length > SHOWN && (
          <Link href="/certificates" className="mt-8 inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-white">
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
