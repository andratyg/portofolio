"use client";

import React, { useMemo, useRef, useState } from 'react';
import { m as motion, useInView } from 'framer-motion';
import { ArrowUpRight, Lock, Trophy } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { CertificateLink, CertificatePicture, useCertificateSheet } from '@/components/site/certificate-sheet';
import { useListNote } from '@/components/site/list-note';
import { atRest, Reveal, SectionHeading, useT } from '@/components/site/ui';
import type { Certificate } from '@/lib/types';
import { certificateDate, certificateIssuer, certificateTitle, sortCertificates } from '@/lib/certificate';
import { cn } from '@/lib/utils';

export { CertificateSheet } from '@/components/site/certificate-sheet';

interface CertificatesProps {
  /** h1 when this section is the page's main heading (standalone page), h2 on the home page. */
  headingAs?: 'h1' | 'h2';
  initialCertificates?: Certificate[];
}

const PAGE = 8;

// Only the issuers with the most certificates show up front, so the filter stays one row.
const TOP_ISSUERS = 4;

/** Rows with a small picture on phones and tablets, picture cards from lg. */
const GRID = 'grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5';

function Achievement({
  cert,
  heading: Heading,
  onOpen,
}: {
  cert: Certificate;
  heading: 'h2' | 'h3';
  onOpen: (cert: Certificate) => void;
}) {
  const { language } = useLanguage();
  const t = useT();
  const badgeRef = useRef<HTMLSpanElement>(null);
  // The badge unlocks, like a game achievement, the first time it is on screen.
  const unlocked = useInView(badgeRef, { once: true, amount: 0.8 });
  const issuer = certificateIssuer(cert);
  const date = certificateDate(cert.year, language);

  return (
    // The row wraps, so the text goes under the picture when large text leaves too little room beside it.
    <article className="group ink-box relative flex h-full flex-wrap gap-4 bg-sheet p-3 text-ink transition-transform hover:-translate-y-0.5 active:translate-y-0.5 lg:flex-col lg:flex-nowrap lg:gap-0 lg:p-0">
      <div className="relative w-2/5 min-w-24 max-w-28 shrink-0 self-start lg:w-full lg:max-w-none">
        <CertificatePicture
          cert={cert}
          sizes="(min-width: 1220px) 258px, (min-width: 1024px) 22vw, 112px"
          className="rounded border-2 border-ink lg:rounded-b-none lg:rounded-t-md lg:border-0 lg:border-b-2"
        />
        <span ref={badgeRef} aria-hidden="true" className="absolute -bottom-2 -right-2 lg:-bottom-5 lg:right-4">
          <span
            className={cn(
              'shine flex h-8 w-8 items-center justify-center rounded-md border-2 border-ink transition-[background-color,transform] duration-500 group-hover:-rotate-6 lg:h-10 lg:w-10',
              unlocked ? 'unlock-pop bg-pop' : 'bg-line',
            )}
          >
            {unlocked ? <Trophy className="h-4 w-4 lg:h-5 lg:w-5" /> : <Lock className="h-4 w-4 text-ink-muted" />}
          </span>
        </span>
      </div>

      <div className="flex min-w-0 flex-1 basis-28 flex-col lg:flex-1 lg:p-4 lg:pt-6">
        <Heading className="break-words font-display text-base font-extrabold leading-snug xl:text-lg">
          {/* The link stretches over the whole card. */}
          <CertificateLink
            cert={cert}
            onOpen={onOpen}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:shadow-none focus-visible:outline-none focus-visible:after:ring-4 focus-visible:after:ring-pop"
          >
            {certificateTitle(cert, language)}
          </CertificateLink>
        </Heading>
        {issuer && <p className="mt-1 text-sm text-ink-muted">{issuer}</p>}
        {date && (
          <p className="mt-1 font-code text-xs text-ink-muted">
            {t('terbuka', 'unlocked')} {date}
          </p>
        )}
        <span
          aria-hidden="true"
          className="mt-auto inline-flex items-center gap-1 self-start pt-3 font-display text-sm font-extrabold text-brand"
        >
          <span className="ink-link">{t('Lihat detail', 'See details')}</span>
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </article>
  );
}

export const Certificates = ({ initialCertificates, headingAs = 'h2' }: CertificatesProps) => {
  const { language } = useLanguage();
  const t = useT();
  const { certificates: storeCertificates, isLoading } = useProjectStore();
  const note = useListNote('certificates');
  const [chosenIssuer, setChosenIssuer] = useState('all');
  const [expanded, setExpanded] = useState(false);
  const [allIssuers, setAllIssuers] = useState(false);

  const certificates = useMemo(
    () => sortCertificates(storeCertificates.length > 0 ? storeCertificates : initialCertificates ?? []),
    [storeCertificates, initialCertificates],
  );

  const issuers = useMemo(() => {
    const counts = new Map<string, number>();
    certificates.forEach((c) => {
      const name = certificateIssuer(c);
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [certificates]);

  // The store replaces the server's list, and the chosen issuer may not be in the new one.
  const issuer = issuers.some(([name]) => name === chosenIssuer) ? chosenIssuer : 'all';
  const hiddenIssuers = Math.max(0, issuers.length - TOP_ISSUERS);
  const visibleIssuers =
    allIssuers || hiddenIssuers === 0
      ? issuers
      : issuers.filter(([name], i) => i < TOP_ISSUERS || name === issuer);

  const latest = certificates[0];
  const filtered = issuer === 'all' ? certificates : certificates.filter((c) => certificateIssuer(c) === issuer);
  const shown = expanded ? filtered : filtered.slice(0, PAGE);
  const { openCertificate, sheet } = useCertificateSheet(filtered);

  return (
    <section id="certificates" className="canvas-dots scroll-mt-20 border-t-2 border-ink bg-brand py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionHeading
              as={headingAs}
              number="04"
              label={t('Sertifikat', 'Certificates')}
              title={t('Kursus yang sudah saya selesaikan', 'Courses I have finished')}
            />
            {certificates.length > 0 && (
              <p className="mt-5 font-code text-sm text-brand-soft">
                {t(`${certificates.length} sertifikat`, `${certificates.length} certificates`)}
                {issuers.length > 0 && t(` · dari ${issuers.length} penerbit`, ` · from ${issuers.length} issuers`)}
              </p>
            )}
          </div>

          {/* The newest certificate slides in like an in-game "achievement unlocked" toast. */}
          {latest && (
            <motion.div
              initial={{ opacity: 0, x: 60 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.2 }}
              className={cn(
                'flex w-full max-w-sm items-center gap-3 rounded-2xl border-2 border-ink bg-ink py-2 pl-2 pr-5 text-white shadow-ink',
                atRest,
              )}
            >
              <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pop text-ink">
                <Trophy className="h-5 w-5" />
              </span>
              <span className="min-w-0 break-words">
                <span className="block font-code text-xs uppercase tracking-[0.1em] text-brand-soft">
                  {t('Achievement terbaru', 'Latest achievement')}
                </span>
                <span className="line-clamp-2 font-display font-extrabold leading-snug">
                  {certificateTitle(latest, language)}
                </span>
              </span>
            </motion.div>
          )}
        </div>

        {issuers.length > 1 && (
          <div role="group" aria-label={t('Saring penerbit', 'Filter by issuer')} className="mt-12 flex flex-wrap gap-2">
            {[['all', certificates.length] as [string, number], ...visibleIssuers].map(([name, count]) => {
              const selected = issuer === name;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setChosenIssuer(name);
                    setExpanded(false);
                  }}
                  className={cn(
                    'inline-flex min-h-[44px] items-center gap-2 rounded-md border-2 border-ink px-3 font-display text-sm font-extrabold text-ink transition-[background-color,transform]',
                    selected ? 'bg-pop' : 'bg-sheet hover:-translate-y-0.5',
                  )}
                >
                  {name === 'all' ? t('Semua', 'All') : name}
                  <span className={cn('tabular-nums', !selected && 'text-ink-muted')}>{count}</span>
                </button>
              );
            })}
            {hiddenIssuers > 0 && (
              <button
                type="button"
                aria-expanded={allIssuers}
                onClick={() => setAllIssuers((v) => !v)}
                className="inline-flex min-h-[44px] items-center rounded-md border-2 border-dashed border-white px-3 font-display text-sm font-extrabold text-white transition-colors hover:bg-brand-deep"
              >
                {allIssuers ? t('Lebih sedikit', 'Fewer') : t(`+${hiddenIssuers} penerbit lain`, `+${hiddenIssuers} more issuers`)}
              </button>
            )}
          </div>
        )}

        <div className="mt-10">
          {certificates.length > 0 ? (
            <ul className={GRID}>
              {shown.map((cert, i) => (
                <Reveal as="li" key={cert.id} delay={(i % 4) * 0.06}>
                  <Achievement cert={cert} heading={headingAs === 'h1' ? 'h2' : 'h3'} onOpen={openCertificate} />
                </Reveal>
              ))}
            </ul>
          ) : isLoading ? (
            // As tall as the filter, the cards and the button that come with the data, so the page does not jump.
            <div
              role="status"
              className="min-h-[112rem] sm:min-h-[86rem] md:min-h-[60rem] lg:min-h-[54rem] xl:min-h-[58rem]"
            >
              <span className="sr-only">{note}</span>
              <div aria-hidden="true" className={GRID}>
                {Array.from({ length: PAGE }, (_, i) => (
                  <div key={i} className="h-36 animate-pulse rounded-lg border-2 border-white/30 bg-brand-deep lg:h-80" />
                ))}
              </div>
            </div>
          ) : (
            <p role="status" className="ink-box bg-sheet p-8 text-center font-display text-lg font-bold text-ink-muted">
              {note}
            </p>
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
      {sheet}
    </section>
  );
};
