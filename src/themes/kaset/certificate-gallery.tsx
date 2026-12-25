"use client";

import React, { useId, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Award, ChevronDown } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useLanguage } from '@/components/providers/LanguageContext';
import { CertificateSheet } from '@/components/site/certificate-sheet';
import { useT } from '@/components/site/ui';
import {
  certificateDate,
  certificateIssuer,
  certificateTime,
  certificateTitle,
  isHttpUrl,
} from '@/lib/certificate';
import type { Certificate } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useProjectStore } from '@/stores/ProjectStore';
import { labelOn, mainLabel, paperLabel, paperPanel } from './labels';

/** Issuers with a button of their own before the rest go behind "+4 more". */
const TOP_ISSUERS = 4;

/** The whole certificate on white paper, or a plain note when there is no picture to show. */
function CertificateImage({ url }: { url: string }) {
  const t = useT();
  const src = isHttpUrl(url) ? url.trim() : '';
  // The address that failed or arrived, not a yes or no, so a corrected address gets a new try.
  const [failedSrc, setFailedSrc] = useState('');
  const [loadedSrc, setLoadedSrc] = useState('');

  return (
    <span className="relative block aspect-[10/7] w-[104px] shrink-0 overflow-hidden rounded-sm border-2 border-ink bg-white sm:w-full sm:rounded-none sm:border-0 sm:border-b-2">
      {src && src !== failedSrc ? (
        <>
          {src !== loadedSrc && (
            <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-line text-ink-muted">
              <Award className="h-6 w-6 sm:h-9 sm:w-9" />
            </span>
          )}
          <Image
            src={src}
            alt=""
            fill
            loading="lazy"
            sizes="(min-width: 1280px) 260px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 104px"
            onLoad={() => setLoadedSrc(src)}
            onError={() => setFailedSrc(src)}
            className="object-contain"
          />
        </>
      ) : (
        <span
          aria-hidden="true"
          className="flex h-full flex-col items-center justify-center gap-1 px-1 text-center text-xs leading-tight text-ink-muted sm:gap-2 sm:text-sm"
        >
          <Award className="h-6 w-6 sm:h-9 sm:w-9" />
          {t('Gambar belum ada', 'No image yet')}
        </span>
      )}
    </span>
  );
}

/** One certificate: a row in the list on a phone, a card with the image on top from `sm`. */
function CertificateCard({ cert, onOpen }: { cert: Certificate; onOpen: () => void }) {
  const { language } = useLanguage();
  const issuer = certificateIssuer(cert);
  const date = certificateDate(cert.year, language);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className="group relative flex min-h-[76px] w-full items-center gap-3 rounded-[inherit] p-3 text-left transition-[background-color,transform] duration-150 [@media(hover:hover)]:hover:bg-white focus-visible:z-10 active:bg-white motion-reduce:transition-none sm:h-full sm:flex-col sm:items-stretch sm:gap-0 sm:overflow-hidden sm:rounded-lg sm:border-2 sm:border-ink sm:bg-sheet sm:p-0 sm:active:translate-y-px"
    >
      <CertificateImage url={cert.imageUrl} />
      <span className="min-w-0 flex-1 sm:flex sm:flex-col sm:p-4">
        <span className="line-clamp-2 break-words font-display font-extrabold leading-snug underline-offset-2 group-hover:underline">
          {certificateTitle(cert, language)}
        </span>
        <span className="mt-1 block break-words text-sm text-ink-muted sm:mt-auto sm:pt-3">
          {issuer && <span className="block">{issuer}</span>}
          {date && <span className="block">{date}</span>}
        </span>
      </span>
    </button>
  );
}

/**
 * Every certificate with its picture, newest first. The list can be narrowed to one
 * issuer, and the detail dialog steps through whatever the list shows.
 */
export function CertificateGallery() {
  const t = useT();
  const { play } = useAudioFX();
  const { certificates, isLoading, error } = useProjectStore();
  const selectId = useId();
  const [issuer, setIssuer] = useState<string | null>(null);
  const [allIssuers, setAllIssuers] = useState(false);
  // The certificate stays selected while the dialog fades out, so its counter and size hold still.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const all = useMemo(
    () => [...certificates].sort((a, b) => certificateTime(b.year) - certificateTime(a.year)),
    [certificates],
  );

  const issuers = useMemo(() => {
    const counts = new Map<string, number>();
    all.forEach((cert) => {
      const name = certificateIssuer(cert);
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    });
    return [...counts].sort((a, b) => b[1] - a[1]);
  }, [all]);

  if (all.length === 0) {
    return (
      <div>
        <p role="status" className="text-lg font-semibold text-white">
          {isLoading
            ? t('Memuat sertifikat...', 'Loading certificates...')
            : error
              ? t('Sertifikat gagal dimuat.', 'The certificates could not be loaded.')
              : t('Belum ada sertifikat.', 'No certificates yet.')}
        </p>
        {!isLoading && (
          <Link href="/certificates" className={cn(mainLabel, 'mt-5')}>
            {t('Buka halaman sertifikat', 'Open the certificates page')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    );
  }

  // Fresh data can drop the chosen issuer; the list then shows everything again.
  const active = issuers.some(([name]) => name === issuer) ? issuer : null;
  const shown = active ? all.filter((cert) => certificateIssuer(cert) === active) : all;
  const folded = issuers.slice(TOP_ISSUERS).filter(([name]) => name !== active);
  const visibleIssuers = allIssuers ? issuers : issuers.filter((entry) => !folded.includes(entry));

  const index = shown.findIndex((cert) => cert.id === selectedId);

  const choose = (name: string | null) => {
    if (name === active) return;
    play('tab');
    setIssuer(name);
  };

  const openCert = (id: string) => {
    play('modal');
    setSelectedId(id);
    setOpen(true);
  };

  const step = (delta: number) => {
    play('tab');
    setSelectedId(shown[(index + delta + shown.length) % shown.length].id);
  };

  const plural = shown.length === 1 ? '' : 's';

  return (
    <div>
      <p aria-live="polite" className="font-semibold text-white">
        {active
          ? t(`${shown.length} sertifikat dari ${active}`, `${shown.length} certificate${plural} from ${active}`)
          : t(`${shown.length} sertifikat, terbaru lebih dulu`, `${shown.length} certificate${plural}, newest first`)}
      </p>

      {issuers.length > 1 && (
        <>
          <div className="mt-3 sm:hidden">
            <label htmlFor={selectId} className="text-sm font-semibold text-brand-soft">
              {t('Penerbit', 'Issuer')}
            </label>
            <div className="relative mt-1">
              <select
                id={selectId}
                value={active ?? ''}
                onChange={(event) => choose(event.target.value || null)}
                className="h-12 w-full cursor-pointer appearance-none truncate rounded-md border-2 border-ink bg-sheet pl-3 pr-10 text-base font-semibold text-ink"
              >
                <option value="">{`${t('Semua', 'All')} (${all.length})`}</option>
                {issuers.map(([name, count]) => (
                  <option key={name} value={name}>{`${name} (${count})`}</option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
              />
            </div>
          </div>

          <div
            role="group"
            aria-label={t('Saring menurut penerbit', 'Filter by issuer')}
            className="mt-3 hidden flex-wrap gap-2 sm:flex"
          >
            {[[null, all.length] as const, ...visibleIssuers].map(([name, count]) => {
              const selected = name === active;
              return (
                <button
                  key={name ?? ''}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => choose(name)}
                  className={cn(paperLabel, selected && labelOn)}
                >
                  {name ?? t('Semua', 'All')}{' '}
                  <span className="font-semibold tabular-nums">{count}</span>
                </button>
              );
            })}
            {folded.length > 0 && (
              <button
                type="button"
                aria-expanded={allIssuers}
                onClick={() => setAllIssuers((value) => !value)}
                className={paperLabel}
              >
                {allIssuers
                  ? t('Lebih sedikit', 'Fewer')
                  : t(`+${folded.length} penerbit lain`, `${folded.length} more issuer${folded.length === 1 ? '' : 's'}`)}
                <ChevronDown
                  aria-hidden="true"
                  className={cn('h-4 w-4 transition-transform motion-reduce:transition-none', allIssuers && 'rotate-180')}
                />
              </button>
            )}
          </div>
        </>
      )}

      <ul
        className={cn(
          paperPanel,
          'mt-4 divide-y-2 divide-line sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-5 sm:divide-y-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:shadow-none lg:grid-cols-3 xl:grid-cols-4',
        )}
      >
        {shown.map((cert) => (
          <li key={cert.id} className="first:rounded-t-md last:rounded-b-md">
            <CertificateCard cert={cert} onOpen={() => openCert(cert.id)} />
          </li>
        ))}
      </ul>

      <Link
        href="/certificates"
        className="mt-8 inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-white"
      >
        <span className="underline decoration-pop decoration-2 underline-offset-4">
          {t('Buka halaman semua sertifikat', 'Open the page with every certificate')}
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>

      <CertificateSheet
        cert={open ? (shown[index] ?? null) : null}
        onClose={() => setOpen(false)}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
        position={index < 0 ? undefined : { index, total: shown.length }}
      />
    </div>
  );
}
