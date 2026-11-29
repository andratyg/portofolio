"use client";

import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Reveal, SectionHeading, useT } from '@/components/site/ui';
import type { Certificate } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CertificatesProps {
  initialCertificates?: Certificate[];
}

const PAGE = 8;
const yearOf = (value: string) => value.match(/\d{4}/)?.[0] ?? value;

function Ticket({ cert }: { cert: Certificate }) {
  const { language } = useLanguage();
  const t = useT();
  const title = language === 'id' ? cert.titleId || cert.titleEn : cert.titleEn || cert.titleId;
  const href = cert.credentialUrl || cert.imageUrl;

  return (
    <article className="group ink-box flex h-full overflow-hidden bg-sheet transition-transform duration-200 hover:-rotate-1">
      {/* Ticket stub with a perforated edge */}
      <div className="relative flex w-20 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-ink bg-trayek px-2 sm:w-24">
        <span className="font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink">
          {t('Tahun', 'Year')}
        </span>
        <span className="font-display text-2xl font-extrabold tabular-nums text-ink">{yearOf(cert.year)}</span>
        <span aria-hidden="true" className="absolute -right-[9px] -top-[9px] h-4 w-4 rounded-full border-2 border-ink bg-paper-soft" />
        <span aria-hidden="true" className="absolute -bottom-[9px] -right-[9px] h-4 w-4 rounded-full border-2 border-ink bg-paper-soft" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <span className="truncate font-display text-xs font-extrabold uppercase tracking-[0.1em] text-ink-muted">
          {cert.issuer?.trim()}
        </span>
        <h3 className="mt-1 font-display text-lg font-extrabold leading-snug text-ink">{title}</h3>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex min-h-[44px] items-center gap-1 self-start pt-2 font-display text-sm font-extrabold text-angkot hover:underline hover:decoration-2 hover:underline-offset-4"
          >
            {cert.credentialUrl ? t('Cek keasliannya', 'Verify it') : t('Lihat sertifikat', 'View certificate')}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">{t(`: ${title} (tab baru)`, `: ${title} (new tab)`)}</span>
          </a>
        )}
      </div>
    </article>
  );
}

export const Certificates = ({ initialCertificates }: CertificatesProps) => {
  const t = useT();
  const { certificates: storeCertificates, isLoading } = useProjectStore();
  const [issuer, setIssuer] = useState<string>('all');
  const [expanded, setExpanded] = useState(false);

  const certificates = useMemo(() => {
    const list = storeCertificates.length > 0 ? storeCertificates : initialCertificates ?? [];
    return [...list].sort((a, b) => Number(yearOf(b.year)) - Number(yearOf(a.year)));
  }, [storeCertificates, initialCertificates]);

  const issuers = useMemo(() => {
    const counts = new Map<string, number>();
    certificates.forEach((c) => {
      const name = c.issuer?.trim();
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [certificates]);

  const filtered = issuer === 'all' ? certificates : certificates.filter((c) => c.issuer?.trim() === issuer);
  const shown = expanded ? filtered : filtered.slice(0, PAGE);
  const loading = isLoading && certificates.length === 0;

  return (
    <section id="certificates" className="halftone scroll-mt-20 border-t-2 border-ink bg-paper-soft py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Unlike the other sections, the count itself is the headline: one big ticket stub. */}
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:gap-10">
          {certificates.length > 0 && (
            <div
              style={{ '--rot': '-5deg' } as React.CSSProperties}
              className="wiggle ink-box flex w-40 shrink-0 flex-col items-center bg-trayek px-4 pb-3 pt-1 text-ink [transform:rotate(var(--rot))]"
            >
              <span className="font-display text-[clamp(4.5rem,10vw,6.5rem)] font-extrabold leading-none tabular-nums">
                {certificates.length}
              </span>
              <span className="mt-1 w-full border-t-2 border-dashed border-ink pt-2 text-center font-display text-xs font-extrabold uppercase tracking-[0.14em]">
                {t('karcis', 'tickets')}
              </span>
            </div>
          )}
          <SectionHeading
            number="04"
            label={t('Sertifikat', 'Certificates')}
            title={t('Karcis belajar', 'Learning tickets')}
            note={t('tiap kelas yang selesai, satu karcis', 'one ticket for every course finished')}
          />
        </div>

        {issuers.length > 1 && (
          <div role="group" aria-label={t('Saring penerbit', 'Filter by issuer')} className="mt-10 flex flex-wrap gap-2">
            {[['all', certificates.length] as [string, number], ...issuers].map(([name, count]) => {
              const selected = issuer === name;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setIssuer(name);
                    setExpanded(false);
                  }}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-2 rounded-md border-2 border-ink px-3 font-display text-sm font-bold transition-colors',
                    selected ? 'bg-ink text-paper' : 'bg-sheet text-ink hover:bg-trayek',
                  )}
                >
                  {name === 'all' ? t('Semua', 'All') : name}
                  <span className={cn('tabular-nums', selected ? 'text-trayek' : 'text-ink-muted')}>{count}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-10">
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2" aria-busy="true" aria-label={t('Memuat sertifikat', 'Loading certificates')}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-32 animate-pulse rounded-lg border-2 border-ink/20 bg-paper" />
              ))}
            </div>
          ) : shown.length === 0 ? (
            <p className="ink-box bg-sheet p-8 text-center font-display text-lg font-bold text-ink-muted">
              {t('Belum ada sertifikat.', 'No certificates yet.')}
            </p>
          ) : (
            <ul className="grid gap-5 md:grid-cols-2">
              {shown.map((cert, i) => (
                <Reveal as="li" key={cert.id} delay={(i % 2) * 0.06}>
                  <Ticket cert={cert} />
                </Reveal>
              ))}
            </ul>
          )}

          {filtered.length > PAGE && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="ink-box ink-press inline-flex min-h-[48px] items-center bg-sheet px-6 font-display font-extrabold text-ink"
              >
                {expanded
                  ? t('Tampilkan lebih sedikit', 'Show fewer')
                  : t(`Tampilkan semua (${filtered.length})`, `Show all (${filtered.length})`)}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
