"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Trophy } from 'lucide-react';
import type { Certificate } from '@/lib/types';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Breadcrumbs } from '@/components/ui/Breadcrumb';
import { BackLink, PageCanvas, sheet } from '@/components/site/page';
import { useT } from '@/components/site/ui';
import {
  certificateDate,
  certificateDescription,
  certificateIssuer,
  certificateOriginal,
  certificatePath,
  certificateTitle,
  certificateYear,
  isHttpUrl,
} from '@/lib/certificate';
import { OWNER_NAME } from '@/lib/seo';
import { cn } from '@/lib/utils';

interface CertificateDetailClientProps {
  cert: Certificate;
  others: Certificate[];
}

/** A certificate's own page: the scan in an ink frame, the facts, its notes, and more certificates. */
export function CertificateDetailClient({ cert, others }: CertificateDetailClientProps) {
  const { language } = useLanguage();
  const t = useT();

  const title = certificateTitle(cert, language) || t('Sertifikat', 'Certificate');
  const description = certificateDescription(cert, language);
  const issuer = certificateIssuer(cert);
  const year = certificateYear(cert.year);
  const original = certificateOriginal(cert);
  const hasImage = isHttpUrl(cert.imageUrl);

  const earned = t(
    `Diraih ${OWNER_NAME}${issuer ? ` dari ${issuer}` : ''}${year ? `, ${year}` : ''}.`,
    `Earned by ${OWNER_NAME}${issuer ? ` from ${issuer}` : ''}${year ? `, ${year}` : ''}.`,
  );

  return (
    <PageCanvas>
      <article className="mx-auto max-w-5xl px-4 sm:px-6">
        <Breadcrumbs items={[{ label: t('Sertifikat', 'Certificates'), href: '/certificates' }, { label: title }]} />
        <BackLink href="/certificates" label={t('Semua sertifikat', 'All certificates')} className="mt-2" />

        <p className="mt-8 font-code text-sm uppercase tracking-[0.08em] text-brand-soft">
          {t('Sertifikat', 'Certificate')}
          {issuer ? ` · ${issuer}` : ''}
        </p>
        <h1 className="enter enter-nudge mt-3 font-display text-[clamp(2rem,5.5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-white">
          {title}
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-brand-soft">{earned}</p>

        <figure className="mt-10 overflow-hidden rounded-lg border-2 border-ink bg-ink shadow-ink-lg">
          <figcaption className="px-4 py-2 font-code text-xs text-brand-soft">
            {t('berkas sertifikat', 'certificate file')}
          </figcaption>
          <div className="relative aspect-[4/3] bg-white sm:aspect-[16/10]">
            {hasImage ? (
              <Image
                src={cert.imageUrl.trim()}
                alt={t(`Sertifikat ${title} milik ${OWNER_NAME}`, `${title} certificate earned by ${OWNER_NAME}`)}
                fill
                priority
                sizes="(max-width: 1024px) 95vw, 1000px"
                className="object-contain"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-ink-muted">
                <Trophy className="h-10 w-10" aria-hidden="true" />
                <p className="font-code text-sm">{t('Gambar sertifikat belum diunggah.', 'No certificate image uploaded yet.')}</p>
              </div>
            )}
          </div>
        </figure>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
          <section className={cn(sheet, 'p-5 sm:p-7')}>
            <h2 className="font-display text-xl font-extrabold">{t('Tentang sertifikat ini', 'About this certificate')}</h2>
            <p className={cn('mt-3 whitespace-pre-wrap leading-relaxed', !description && 'text-ink-muted')}>
              {description || t('Belum ada keterangan untuk sertifikat ini.', 'No notes for this certificate yet.')}
            </p>
          </section>

          <aside className={cn(sheet, 'flex flex-col gap-5 p-5 sm:p-6')}>
            <dl className="grid gap-4">
              <div>
                <dt className="font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{t('Penerbit', 'Issuer')}</dt>
                <dd className="mt-0.5 font-display font-extrabold">{issuer || '-'}</dd>
              </div>
              <div>
                <dt className="font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{t('Terbit', 'Issued')}</dt>
                <dd className="mt-0.5 font-display font-extrabold">{certificateDate(cert.year, language) || '-'}</dd>
              </div>
              <div>
                <dt className="font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{t('Berlaku sampai', 'Valid until')}</dt>
                <dd className="mt-0.5 font-display font-extrabold">{certificateDate(cert.validUntil, language) || t('Tidak ada batas', 'No expiry')}</dd>
              </div>
            </dl>
            {original && (
              <a
                href={original}
                target="_blank"
                rel="noopener noreferrer"
                className="ink-box ink-press inline-flex min-h-[48px] items-center justify-center gap-2 bg-pop px-5 font-display font-extrabold text-ink"
              >
                {isHttpUrl(cert.credentialUrl) ? t('Cek keasliannya', 'Verify it') : t('Buka file asli', 'Open the original')}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">{t('(tab baru)', '(new tab)')}</span>
              </a>
            )}
          </aside>
        </div>

        {others.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t('Sertifikat lain', 'More certificates')}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {others.map((other) => (
                <li key={other.id}>
                  <Link
                    href={certificatePath(other)}
                    prefetch={false}
                    className={cn(sheet, 'flex h-full flex-col p-4 transition-transform hover:-translate-y-0.5 sm:p-5')}
                  >
                    <span className="truncate font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{certificateIssuer(other)}</span>
                    <span className="mt-1 font-display text-lg font-extrabold leading-snug">{certificateTitle(other, language)}</span>
                    <span className="mt-1 font-code text-xs text-ink-muted">{certificateYear(other.year)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </PageCanvas>
  );
}
