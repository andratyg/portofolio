"use client";

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Reveal, useT } from '@/components/site/ui';
import { ExperienceDetailDialog, ExperienceThumb } from '@/components/site/experience-dialog';
import { RoomHeading, TONES, startYear, toneStyle } from '@/themes/kamar-gelap/ui';
import { certificatePath, certificateTitle, certificateYear } from '@/lib/certificate';
import { cn } from '@/lib/utils';
import type { Experience } from '@/lib/types';

/**
 * About and route as a contact sheet: a short bio with the facts beside it,
 * then each school or role as one frame of a strip, in order.
 */
export function ContactSheet() {
  const t = useT();
  const { language } = useLanguage();
  const { profile, experiences } = useProjectStore();
  const [selected, setSelected] = useState<Experience | null>(null);
  const about = language === 'id' ? profile.aboutMeId : profile.aboutMeEn;

  const facts = ([1, 2, 3, 4] as const)
    .map((n) => {
      const p = profile as unknown as Record<string, string | undefined>;
      return {
        label: language === 'id' ? p[`highlight${n}LabelId`] : p[`highlight${n}LabelEn`],
        value: language === 'id' ? p[`highlight${n}ValueId`] : p[`highlight${n}ValueEn`],
      };
    })
    .filter((f): f is { label: string; value: string } => Boolean(f.label && f.value));

  const frames = useMemo(() => [...experiences].sort((a, b) => startYear(a.year) - startYear(b.year)), [experiences]);

  return (
    <section id="journey" className="scroll-mt-20 border-t border-white/10 bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RoomHeading tone="fixer" title={t('Tentang dan riwayat', 'About and route')} />

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {about && <p className="text-xl leading-relaxed text-white lg:col-span-7">{about}</p>}
          {facts.length > 0 && (
            <dl className="grid gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              {facts.map((f, i) => (
                <div key={f.label} style={toneStyle(TONES[i % TONES.length])} className="border-l-4 border-[rgb(var(--accent))] pl-4">
                  <dt className="text-sm text-brand-soft">{f.label}</dt>
                  <dd className="mt-0.5 font-semibold text-white">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {frames.length > 0 && (
          <ol className={cn('mt-16 grid gap-px overflow-hidden rounded-sm sm:grid-cols-2', frames.length >= 3 && 'lg:grid-cols-3')}>
            {frames.map((exp, i) => (
              <Reveal
                as="li"
                key={exp.id}
                delay={i * 0.08}
                className="border border-white/15 bg-brand-deep"
              >
                <button
                  type="button"
                  onClick={() => setSelected(exp)}
                  aria-haspopup="dialog"
                  style={toneStyle(TONES[(i + 2) % TONES.length])}
                  className="sheet-frame flex h-full min-h-[44px] w-full cursor-pointer flex-col p-6 text-left transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
                >
                  <span aria-hidden="true" className="sheet-tab mb-5 block h-1.5 w-12 bg-[rgb(var(--accent))]" />
                  <ExperienceThumb exp={exp} className="mb-4 h-12 w-12 border-white/25" />
                  <span className="text-4xl font-extrabold tabular-nums tracking-[-0.04em] text-[rgb(var(--accent))]">{exp.year}</span>
                  <span className="mt-4 font-display text-xl font-extrabold text-white">
                    {language === 'id' ? exp.titleId || exp.titleEn : exp.titleEn || exp.titleId}
                  </span>
                  {exp.company && <span className="mt-1 text-brand-soft">{exp.company}</span>}
                  {(language === 'id' ? exp.descriptionId : exp.descriptionEn) && (
                    <span className="mt-3 text-sm leading-relaxed text-brand-soft">
                      {language === 'id' ? exp.descriptionId : exp.descriptionEn}
                    </span>
                  )}
                  <span className="mt-auto pt-4 text-sm font-semibold text-white underline decoration-2 underline-offset-4">
                    {t('Lihat detail', 'View details')}
                  </span>
                </button>
              </Reveal>
            ))}
          </ol>
        )}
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

/** Certificates as a darkroom log: one row each, newest first, with a safelight line on hover. */
export function CertificateLog() {
  const t = useT();
  const { language } = useLanguage();
  const { certificates } = useProjectStore();

  const rows = useMemo(
    () => [...certificates].sort((a, b) => startYear(b.year) - startYear(a.year)),
    [certificates],
  );
  if (rows.length === 0) return null;

  return (
    <section id="certificates" className="scroll-mt-20 border-t border-white/10 bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RoomHeading
          tone="pop"
          title={t('Sertifikat', 'Certificates')}
          sub={t(`${rows.length} sertifikat, yang terbaru di atas.`, `${rows.length} certificates, newest first.`)}
        />
        <ul className="mt-12 border-t border-white/15">
          {rows.slice(0, SHOWN).map((cert, i) => (
            <Reveal as="li" key={cert.id} delay={Math.min(i, 6) * 0.04} className="border-b border-white/15">
              <Link
                href={certificatePath(cert)}
                style={toneStyle(TONES[i % TONES.length])}
                className="log-row group grid min-h-[64px] grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-4 py-4 sm:grid-cols-[5rem_minmax(0,1fr)_minmax(0,14rem)_auto]"
              >
                <span className="tabular-nums font-semibold text-[rgb(var(--accent))]">{certificateYear(cert.year)}</span>
                <span className="font-semibold text-white">{certificateTitle(cert, language)}</span>
                <span className="hidden truncate text-brand-soft sm:block">{cert.issuer}</span>
                <ArrowUpRight
                  className="h-5 w-5 text-brand-soft transition-[transform,color] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[rgb(var(--accent))]"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          ))}
        </ul>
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
