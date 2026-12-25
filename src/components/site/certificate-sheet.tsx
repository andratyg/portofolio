"use client";

import React, { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, ChevronLeft, ChevronRight, Trophy, X } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useT } from '@/components/site/ui';
import {
  certificateDate,
  certificateDescription,
  certificateIssuer,
  certificateOriginal,
  certificatePath,
  certificateTitle,
  isHttpUrl,
} from '@/lib/certificate';
import type { Certificate } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CertificateLinkProps extends Omit<React.ComponentProps<typeof Link>, 'href' | 'onClick'> {
  cert: Certificate;
  onOpen: (cert: Certificate) => void;
}

/**
 * A link to the certificate's own page. A plain click opens the window instead; Ctrl/Cmd or
 * middle click, and search engines, still get the page.
 */
export function CertificateLink({ cert, onOpen, ...props }: CertificateLinkProps) {
  return (
    <Link
      {...props}
      href={certificatePath(cert)}
      prefetch={false}
      aria-haspopup="dialog"
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onOpen(cert);
      }}
    />
  );
}

/**
 * The whole certificate on white paper, or a plain note when there is no picture to show.
 * Nearly all of them are 10:7, so that is the frame. It is hidden from screen readers: the
 * title beside it already names the certificate. `data-loaded` turns true once the picture is in.
 */
export function CertificatePicture({
  cert,
  sizes,
  className,
}: {
  cert: Pick<Certificate, 'imageUrl'>;
  sizes: string;
  className?: string;
}) {
  const t = useT();
  const src = isHttpUrl(cert.imageUrl) ? cert.imageUrl.trim() : '';
  // The address that failed or arrived, not a yes or no, so a corrected address gets a new try.
  const [failedSrc, setFailedSrc] = useState('');
  const [loadedSrc, setLoadedSrc] = useState('');

  return (
    <span
      aria-hidden="true"
      data-loaded={src !== '' && src === loadedSrc}
      className={cn('relative block aspect-[10/7] overflow-hidden bg-white', className)}
    >
      {src && src !== failedSrc ? (
        <>
          {src !== loadedSrc && (
            <span className="absolute inset-0 grid place-items-center bg-line text-ink-muted">
              <Trophy className="h-6 w-6" />
            </span>
          )}
          <Image
            src={src}
            alt=""
            fill
            loading="lazy"
            sizes={sizes}
            onLoad={() => setLoadedSrc(src)}
            onError={() => setFailedSrc(src)}
            className="object-contain"
          />
        </>
      ) : (
        <span className="flex h-full flex-col items-center justify-center gap-1 px-1 text-center text-xs leading-tight text-ink-muted">
          <Trophy className="h-6 w-6" />
          {src ? t('Gambar gagal dimuat', 'Image did not load') : t('Gambar belum ada', 'No image yet')}
        </span>
      )}
    </span>
  );
}

/** The detail window for a list. It steps through the whole list; render `sheet` once, beside the list. */
export function useCertificateSheet(list: readonly Certificate[]) {
  const { play } = useAudioFX();
  // The certificate stays selected while the window fades out, so its counter and size hold still.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const index = list.findIndex((cert) => cert.id === selectedId);

  const openCertificate = (cert: Certificate) => {
    play('modal');
    setSelectedId(cert.id);
    setOpen(true);
  };

  const step = (delta: number) => {
    play('tab');
    setSelectedId(list[(index + delta + list.length) % list.length].id);
  };

  const sheet = (
    <CertificateSheet
      cert={open ? (list[index] ?? null) : null}
      onClose={() => setOpen(false)}
      onPrev={() => step(-1)}
      onNext={() => step(1)}
      position={index < 0 ? undefined : { index, total: list.length }}
    />
  );

  return { openCertificate, sheet };
}

interface CertificateSheetProps {
  cert: Certificate | null;
  onClose: () => void;
  /** Go to the neighbouring certificate. The buttons show when both are given and `position` counts more than one. */
  onPrev?: () => void;
  onNext?: () => void;
  /** Where this certificate sits in the list it was opened from; `index` starts at 0. */
  position?: { index: number; total: number };
}

const STEP_BUTTON =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-brand-soft hover:text-white active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop';

/** The certificate opened up: its image, the facts, the description, and a link to the original. */
export function CertificateSheet({ cert, onClose, onPrev, onNext, position }: CertificateSheetProps) {
  const { language } = useLanguage();
  const t = useT();
  // Keep the last certificate while the dialog closes, so its content does not vanish mid-fade.
  const [shown, setShown] = useState<Certificate | null>(cert);
  if (cert && cert !== shown) setShown(cert);
  const c = cert ?? shown;

  const title = c ? certificateTitle(c, language) : '';
  const description = c ? certificateDescription(c, language) : '';
  const hasImage = isHttpUrl(c?.imageUrl);
  const original = c ? certificateOriginal(c) : undefined;

  // The address that arrived or failed, so the frame is never an empty white box.
  const [loadedUrl, setLoadedUrl] = useState('');
  const [failedUrl, setFailedUrl] = useState('');

  const steps = onPrev && onNext && position && position.total > 1 ? { onPrev, onNext, ...position } : null;
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  // Before paint, so the next certificate is never seen scrolled halfway down.
  useLayoutEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [c?.id]);

  const onArrowKey = (event: React.KeyboardEvent) => {
    if (!steps || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft') steps.onPrev();
    else if (event.key === 'ArrowRight') steps.onNext();
    else return;
    event.preventDefault();
  };

  // Radix hands focus back to a Dialog.Trigger. This dialog has none, so for a list the
  // card that opened it is remembered here; the keyboard would otherwise lose its place.
  const focusClose = (event: Event) => {
    event.preventDefault();
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
  };
  const focusOpener = (event: Event) => {
    event.preventDefault();
    // In development, Strict Mode also fires this right after opening; the card is still covered then.
    if (!cert) openerRef.current?.focus();
  };

  return (
    <Dialog.Root open={Boolean(cert)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-ink/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-[91] flex max-h-[92dvh] w-[min(94vw,44rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border-2 border-ink bg-sheet text-ink shadow-ink data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
            // One height for every certificate, so the step buttons stay under the finger.
            steps && 'h-[92dvh] sm:h-[min(92dvh,48rem)]',
          )}
          onKeyDown={steps ? onArrowKey : undefined}
          onOpenAutoFocus={position ? focusClose : undefined}
          onCloseAutoFocus={position ? focusOpener : undefined}
        >
          {c && (
            <>
              <div
                className={cn(
                  'flex shrink-0 items-center justify-between gap-3 border-b-2 border-ink bg-ink py-1 pl-4 pr-1 text-white',
                  steps && 'gap-2 sm:gap-3',
                )}
              >
                <p className={cn('truncate font-code text-sm text-brand-soft', steps && 'min-w-0 flex-1')}>
                  {/* On a phone the step buttons take the room of the first word. */}
                  {steps ? (
                    <span className="hidden sm:inline">{t('Sertifikat', 'Certificate')} · </span>
                  ) : (
                    `${t('Sertifikat', 'Certificate')} · `
                  )}
                  {certificateIssuer(c) || t('tanpa penerbit', 'no issuer')}
                </p>
                {steps && (
                  <div className="flex shrink-0 items-center">
                    <p className="sr-only" aria-live="polite">
                      {t(
                        `Sertifikat ${steps.index + 1} dari ${steps.total}: ${title}`,
                        `Certificate ${steps.index + 1} of ${steps.total}: ${title}`,
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={steps.onPrev}
                      aria-label={t('Sertifikat sebelumnya', 'Previous certificate')}
                      className={STEP_BUTTON}
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <span aria-hidden="true" className="min-w-[7ch] text-center font-code text-sm tabular-nums sm:mx-1.5">
                      {steps.index + 1} / {steps.total}
                    </span>
                    <button
                      type="button"
                      onClick={steps.onNext}
                      aria-label={t('Sertifikat berikutnya', 'Next certificate')}
                      className={STEP_BUTTON}
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                )}
                <Dialog.Close
                  ref={closeRef}
                  aria-label={t('Tutup', 'Close')}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-brand-soft hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </Dialog.Close>
              </div>

              <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                <Dialog.Title className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{title}</Dialog.Title>

                <div className="relative mt-5 aspect-[4/3] overflow-hidden rounded-md border-2 border-ink bg-white sm:aspect-video">
                  {hasImage && failedUrl !== c.imageUrl ? (
                    <>
                      {loadedUrl !== c.imageUrl && (
                        <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-line text-ink-muted">
                          <Trophy className="h-10 w-10" />
                        </span>
                      )}
                      {/* Keyed, so the old picture does not stay under the new title while the next one loads. */}
                      <Image
                        key={c.id}
                        src={c.imageUrl.trim()}
                        alt={t(`Sertifikat ${title}`, `${title} certificate`)}
                        fill
                        sizes="(max-width: 768px) 92vw, 680px"
                        onLoad={() => setLoadedUrl(c.imageUrl)}
                        onError={() => setFailedUrl(c.imageUrl)}
                        className="object-contain"
                      />
                    </>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center text-ink-muted">
                      <Trophy className="h-10 w-10" aria-hidden="true" />
                      <p className="font-code text-sm">
                        {hasImage
                          ? t('Gambar sertifikat gagal dimuat.', 'The certificate image did not load.')
                          : t('Gambar sertifikat belum diunggah.', 'No certificate image uploaded yet.')}
                      </p>
                    </div>
                  )}
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-md border-2 border-ink bg-white px-3 py-2">
                    <dt className="font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{t('Terbit', 'Issued')}</dt>
                    <dd className="mt-0.5 font-display font-extrabold">{certificateDate(c.year, language) || '-'}</dd>
                  </div>
                  <div className="rounded-md border-2 border-ink bg-white px-3 py-2">
                    <dt className="font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{t('Berlaku sampai', 'Valid until')}</dt>
                    <dd className="mt-0.5 font-display font-extrabold">
                      {certificateDate(c.validUntil, language) || t('Tidak ada batas', 'No expiry')}
                    </dd>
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
                    {isHttpUrl(c.credentialUrl) ? t('Cek keasliannya', 'Verify it') : t('Buka file asli', 'Open the original')}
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
