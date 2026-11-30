"use client";

import React, { useMemo, useRef, useState } from 'react';
import { m as motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Lock, Trophy } from 'lucide-react';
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
const titleOf = (cert: Certificate, language: string) =>
  language === 'id' ? cert.titleId || cert.titleEn : cert.titleEn || cert.titleId;

function Achievement({ cert }: { cert: Certificate }) {
  const { language } = useLanguage();
  const t = useT();
  const tileRef = useRef<HTMLSpanElement>(null);
  // The badge unlocks, like a game achievement, the first time it is on screen.
  const unlocked = useInView(tileRef, { once: true, amount: 0.8 });
  const title = titleOf(cert, language);
  const href = cert.credentialUrl || cert.imageUrl;

  return (
    <article className="group ink-box flex h-full items-start gap-4 bg-sheet p-4 text-ink sm:p-5">
      <span
        ref={tileRef}
        aria-hidden="true"
        className={cn(
          'shine flex h-14 w-14 shrink-0 items-center justify-center rounded-md border-2 border-ink transition-[background-color,transform] duration-500 group-hover:-rotate-6',
          unlocked ? 'unlock-pop bg-pop' : 'bg-line',
        )}
      >
        {unlocked ? <Trophy className="h-6 w-6" /> : <Lock className="h-5 w-5 text-ink-muted" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col self-stretch">
        <p className="truncate font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{cert.issuer?.trim()}</p>
        <h3 className="mt-1 font-display text-lg font-extrabold leading-snug">{title}</h3>
        <p className="mt-1 font-code text-xs text-ink-muted">
          {t('terbuka', 'unlocked')} {yearOf(cert.year)}
        </p>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex min-h-[44px] items-center gap-1 self-start pt-2 font-display text-sm font-extrabold text-brand"
          >
            <span className="ink-link">
              {cert.credentialUrl ? t('Cek keasliannya', 'Verify it') : t('Lihat sertifikat', 'View certificate')}
            </span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">{t(`: ${title} (tab baru)`, `: ${title} (new tab)`)}</span>
          </a>
        )}
      </div>
    </article>
  );
}

export const Certificates = ({ initialCertificates }: CertificatesProps) => {
  const { language } = useLanguage();
  const t = useT();
  const reduce = useReducedMotion();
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

  const latest = certificates[0];
  const filtered = issuer === 'all' ? certificates : certificates.filter((c) => c.issuer?.trim() === issuer);
  const shown = expanded ? filtered : filtered.slice(0, PAGE);
  const loading = isLoading && certificates.length === 0;

  return (
    <section id="certificates" className="canvas-dots scroll-mt-20 border-t-2 border-ink bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionHeading
              number="04"
              label={t('Sertifikat', 'Certificates')}
              title={t('Achievement yang sudah terbuka', 'Achievements unlocked')}
              note={t('tiap kelas selesai, satu achievement', 'one achievement per finished course')}
            />
            {certificates.length > 0 && (
              <p className="mt-5 font-code text-sm text-brand-soft">
                {t(`${certificates.length} terbuka`, `${certificates.length} unlocked`)}
                {issuers.length > 0 && t(` · dari ${issuers.length} penerbit`, ` · from ${issuers.length} issuers`)}
              </p>
            )}
          </div>

          {/* The newest certificate slides in like an in-game "achievement unlocked" toast. */}
          {latest && (
            <motion.div
              initial={reduce ? false : { opacity: 0, x: 60 }}
              whileInView={reduce ? undefined : { opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.2 }}
              className="flex w-full max-w-sm items-center gap-3 rounded-2xl border-2 border-ink bg-ink py-2 pl-2 pr-5 text-white shadow-ink"
            >
              <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pop text-ink">
                <Trophy className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-code text-xs uppercase tracking-[0.1em] text-brand-soft">
                  {t('Achievement terbaru', 'Latest achievement')}
                </span>
                <span className="line-clamp-2 font-display font-extrabold leading-snug">{titleOf(latest, language)}</span>
              </span>
            </motion.div>
          )}
        </div>

        {issuers.length > 1 && (
          <div role="group" aria-label={t('Saring penerbit', 'Filter by issuer')} className="mt-12 flex flex-wrap gap-2">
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
                    'inline-flex min-h-[44px] items-center gap-2 rounded-md border-2 border-ink px-3 font-display text-sm font-extrabold text-ink transition-[background-color,transform]',
                    selected ? 'bg-pop' : 'bg-sheet hover:-translate-y-0.5',
                  )}
                >
                  {name === 'all' ? t('Semua', 'All') : name}
                  <span className="tabular-nums text-ink-muted">{count}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-10">
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2" aria-busy="true" aria-label={t('Memuat sertifikat', 'Loading certificates')}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-32 animate-pulse rounded-lg border-2 border-white/30 bg-brand-deep" />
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
                  <Achievement cert={cert} />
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
