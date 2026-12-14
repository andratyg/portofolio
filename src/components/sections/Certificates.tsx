"use client";

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import { m as motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Lock, Trophy, X } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Reveal, SectionHeading, useT } from '@/components/site/ui';
import type { Certificate } from '@/lib/types';
import {
  certificateDescription,
  certificateOriginal,
  certificatePath,
  certificateTitle as titleOf,
  certificateYear as yearOf,
  isHttpUrl as isHttp,
} from '@/lib/certificate';
import { cn } from '@/lib/utils';

interface CertificatesProps {
  /** h1 when this section is the page's main heading (standalone page), h2 on the home page. */
  headingAs?: 'h1' | 'h2';
  initialCertificates?: Certificate[];
}

const PAGE = 8;

function Achievement({ cert, onOpen }: { cert: Certificate; onOpen: (cert: Certificate) => void }) {
  const { language } = useLanguage();
  const t = useT();
  const tileRef = useRef<HTMLSpanElement>(null);
  // The badge unlocks, like a game achievement, the first time it is on screen.
  const unlocked = useInView(tileRef, { once: true, amount: 0.8 });
  const title = titleOf(cert, language);

  return (
    <article className="group ink-box relative flex h-full items-start gap-4 bg-sheet p-4 text-ink transition-transform hover:-translate-y-0.5 sm:p-5">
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
        <h3 className="mt-1 font-display text-lg font-extrabold leading-snug">
          {/* The link stretches over the whole card. A plain click opens the pop-up;
              Ctrl/Cmd or middle click, and search engines, get the certificate's own page. */}
          <Link
            href={certificatePath(cert)}
            prefetch={false}
            onClick={(e) => {
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              onOpen(cert);
            }}
            aria-haspopup="dialog"
            className="text-left after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-4 focus-visible:after:ring-pop"
          >
            {title}
          </Link>
        </h3>
        <p className="mt-1 font-code text-xs text-ink-muted">
          {t('terbuka', 'unlocked')} {yearOf(cert.year)}
        </p>
        <span
          aria-hidden="true"
          className="mt-auto inline-flex min-h-[44px] items-center gap-1 self-start pt-2 font-display text-sm font-extrabold text-brand"
        >
          <span className="ink-link">{t('Lihat detail', 'See details')}</span>
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </article>
  );
}

/** The certificate opened up: its image, the facts, the description, and a link to the original. */
export function CertificateSheet({ cert, onClose }: { cert: Certificate | null; onClose: () => void }) {
  const { language } = useLanguage();
  const t = useT();
  // Keep the last certificate while the dialog closes, so its content does not vanish mid-fade.
  const [shown, setShown] = useState<Certificate | null>(cert);
  if (cert && cert !== shown) setShown(cert);
  const c = cert ?? shown;

  const title = c ? titleOf(c, language) : '';
  const description = c ? certificateDescription(c, language) : '';
  const hasImage = isHttp(c?.imageUrl);
  const original = c ? certificateOriginal(c) : undefined;

  return (
    <Dialog.Root open={Boolean(cert)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-ink/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[91] flex max-h-[92dvh] w-[min(94vw,44rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border-2 border-ink bg-sheet text-ink shadow-ink data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          {c && (
            <>
              <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-ink bg-ink py-1 pl-4 pr-1 text-white">
                <p className="truncate font-code text-sm text-brand-soft">
                  {t('Sertifikat', 'Certificate')} · {c.issuer?.trim() || t('tanpa penerbit', 'no issuer')}
                </p>
                <Dialog.Close
                  aria-label={t('Tutup', 'Close')}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-brand-soft hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </Dialog.Close>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                <Dialog.Title className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{title}</Dialog.Title>

                <div className="relative mt-5 aspect-[4/3] overflow-hidden rounded-md border-2 border-ink bg-white sm:aspect-video">
                  {hasImage ? (
                    <Image
                      src={c.imageUrl.trim()}
                      alt={t(`Sertifikat ${title}`, `${title} certificate`)}
                      fill
                      sizes="(max-width: 768px) 92vw, 680px"
                      className="object-contain"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-ink-muted">
                      <Trophy className="h-10 w-10" aria-hidden="true" />
                      <p className="font-code text-sm">{t('Gambar sertifikat belum diunggah.', 'No certificate image uploaded yet.')}</p>
                    </div>
                  )}
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-md border-2 border-ink bg-white px-3 py-2">
                    <dt className="font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{t('Terbit', 'Issued')}</dt>
                    <dd className="mt-0.5 font-display font-extrabold">{c.year || '-'}</dd>
                  </div>
                  <div className="rounded-md border-2 border-ink bg-white px-3 py-2">
                    <dt className="font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{t('Berlaku sampai', 'Valid until')}</dt>
                    <dd className="mt-0.5 font-display font-extrabold">{c.validUntil?.trim() || t('Tidak ada batas', 'No expiry')}</dd>
                  </div>
                </dl>

                <Dialog.Description className={cn('mt-5 whitespace-pre-wrap leading-relaxed', !description && 'text-ink-muted')}>
                  {description || t('Belum ada keterangan untuk sertifikat ini.', 'No notes for this certificate yet.')}
                </Dialog.Description>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3 border-t-2 border-ink bg-sheet p-4 sm:px-6">
                {original && (
                  <a
                    href={original}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ink-box ink-press inline-flex min-h-[48px] items-center gap-2 bg-pop px-5 font-display font-extrabold text-ink"
                  >
                    {isHttp(c.credentialUrl) ? t('Cek keasliannya', 'Verify it') : t('Buka file asli', 'Open the original')}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">{t('(tab baru)', '(new tab)')}</span>
                  </a>
                )}
                {/* A link to share: the certificate's own page. */}
                <Link
                  href={certificatePath(c)}
                  prefetch={false}
                  className="inline-flex min-h-[48px] items-center gap-1 px-2 font-display font-extrabold text-brand"
                >
                  <span className="ink-link">{t('Halaman sertifikat', 'Certificate page')}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export const Certificates = ({ initialCertificates, headingAs = 'h2' }: CertificatesProps) => {
  const { language } = useLanguage();
  const t = useT();
  const reduce = useReducedMotion();
  const { certificates: storeCertificates, isLoading } = useProjectStore();
  const [issuer, setIssuer] = useState<string>('all');
  const [expanded, setExpanded] = useState(false);
  const [allIssuers, setAllIssuers] = useState(false);
  const [opened, setOpened] = useState<Certificate | null>(null);
  const { play } = useAudioFX();
  const openCert = (cert: Certificate) => {
    play('modal');
    setOpened(cert);
  };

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

  // Only the issuers with the most certificates show up front, so the filter stays one row.
  const TOP_ISSUERS = 4;
  const hiddenIssuers = Math.max(0, issuers.length - TOP_ISSUERS);
  const visibleIssuers =
    allIssuers || hiddenIssuers === 0
      ? issuers
      : issuers.filter(([name], i) => i < TOP_ISSUERS || name === issuer);

  const latest = certificates[0];
  const filtered = issuer === 'all' ? certificates : certificates.filter((c) => c.issuer?.trim() === issuer);
  const shown = expanded ? filtered : filtered.slice(0, PAGE);
  const loading = isLoading && certificates.length === 0;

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
            {[['all', certificates.length] as [string, number], ...visibleIssuers].map(([name, count]) => {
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
                  <Achievement cert={cert} onOpen={openCert} />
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
      <CertificateSheet cert={opened} onClose={() => setOpened(null)} />
    </section>
  );
};
