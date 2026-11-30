'use client';

/**
 * ============================================================================
 * ShortLinkPreviewClient.tsx
 * ============================================================================
 * Short link preview page, on the Meja Nara canvas.
 * 
 * KLAIM KEAMANAN: IMPLEMENTASI OPSI B
 * ----------------------------------------------------------------------------
 * Pendekatan yang dipilih adalah OPSI B (Netral & Informatif):
 * Halaman preview ini secara transparan menampilkan URL tujuan lengkap, hitung
 * mundur otomatis, tombol fast-forward manual, dan tombol pembatalan TANPA klaim
 * palsu/tidak terverifikasi seperti "Diverifikasi 100% Aman / Bebas Malware" 
 * karena belum terhubung ke Google Safe Browsing API.
 * ============================================================================
 */

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, Globe, Home, Pause, Play } from 'lucide-react';
import { inkButton, useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';
import { ShortLink } from '@/lib/types';

interface ShortLinkPreviewClientProps {
  shortLink: ShortLink;
}

const COUNTDOWN_SECONDS = 9;

export function ShortLinkPreviewClient({ shortLink }: { shortLink: ShortLink }) {
  const [timeLeft, setTimeLeft] = useState<number>(COUNTDOWN_SECONDS);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isRedirecting, setIsRedirecting] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const t = useT();

  // Fungsi untuk redirect langsung ke URL tujuan
  const handleProceed = () => {
    if (isRedirecting) return;
    setIsRedirecting(true);
    if (timerRef.current) clearInterval(timerRef.current);
    window.location.href = shortLink.originalUrl;
  };

  // Copy original URL ke clipboard
  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shortLink.originalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy URL:', e);
    }
  };

  // Logika Countdown Timer
  useEffect(() => {
    if (!shortLink.isActive) return;

    if (isPaused || isHovered || isRedirecting) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setIsRedirecting(true);
          window.location.href = shortLink.originalUrl;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, isHovered, isRedirecting, shortLink.originalUrl, shortLink.isActive]);

  const shell = (children: React.ReactNode) => (
    <main id="main" className="canvas-dots flex min-h-screen items-center bg-brand px-4 py-16 text-white">
      <div className="mx-auto w-full max-w-xl">
        <Link href="/" className="inline-flex min-h-[44px] items-center gap-2 font-code text-sm text-brand-soft hover:text-white">
          <span className="rounded-md bg-pop px-1.5 py-0.5 font-display text-xs font-extrabold text-ink">NAT</span>
          naraandratyaga.my.id
        </Link>
        <div className="ink-box mt-4 bg-sheet p-6 text-ink sm:p-8">{children}</div>
      </div>
    </main>
  );

  const slugTag = (
    <p className="inline-flex rounded-md border-2 border-ink bg-white px-2 py-0.5 font-code text-xs font-bold">/l/{shortLink.slug}</p>
  );

  // A link the owner switched off.
  if (!shortLink.isActive) {
    return shell(
      <>
        {slugTag}
        <h1 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">{t('Tautan ini sedang dimatikan', 'This link is switched off')}</h1>
        <p className="mt-2 text-ink-muted">
          {t('Pemiliknya menonaktifkan tautan pendek ini, jadi tidak mengarah ke mana pun untuk sementara.', 'Its owner has switched this short link off, so it does not lead anywhere for now.')}
        </p>
        <Link href="/" className={cn(inkButton.base, inkButton.brand, 'mt-6')}>
          <Home className="h-5 w-5" aria-hidden="true" />
          {t('Ke beranda', 'Go home')}
        </Link>
      </>,
    );
  }

  let targetHostname = shortLink.originalUrl;
  try {
    targetHostname = new URL(shortLink.originalUrl).hostname;
  } catch {
    // Not a parseable URL; show it as it is.
  }

  const progress = ((COUNTDOWN_SECONDS - timeLeft) / COUNTDOWN_SECONDS) * 100;
  const waiting = isPaused || isHovered;

  return shell(
    <>
      {slugTag}
      <h1 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
        {shortLink.title || t('Menuju tautan di luar situs ini', 'Heading to a link outside this site')}
      </h1>
      <p className="mt-1 text-ink-muted">{t('Tautan pendek dari Nara Andra Tyaga.', 'A short link from Nara Andra Tyaga.')}</p>

      {/* The full destination, so the visitor can check it before going. Hovering it pauses the countdown. */}
      <div className="mt-6" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
        <p className="flex items-center gap-1.5 font-code text-xs text-ink-muted">
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          {t('tujuan', 'destination')}: {targetHostname}
        </p>
        <div className="mt-1.5 flex items-start gap-2 rounded-md border-2 border-ink bg-white py-2 pl-3 pr-1">
          <p className="min-w-0 flex-1 select-all break-all py-1 font-code text-sm">{shortLink.originalUrl}</p>
          <button
            type="button"
            onClick={handleCopyUrl}
            aria-label={t('Salin alamat tujuan', 'Copy the destination')}
            className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-muted hover:text-ink"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
        <p className="mt-2 text-sm text-ink-muted">
          {t('Pastikan alamat di atas memang yang kamu tuju sebelum lanjut.', 'Make sure the address above is where you meant to go before continuing.')}
        </p>
      </div>

      {/* Countdown */}
      <div className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <p role="status" className="font-code text-sm font-bold">
            {isRedirecting
              ? t('Mengalihkan...', 'Redirecting...')
              : waiting
                ? t('Hitung mundur dijeda', 'Countdown paused')
                : t(`Lanjut otomatis dalam ${timeLeft} detik`, `Continuing in ${timeLeft}s`)}
          </p>
          {!isRedirecting && (
            <button
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              className="inline-flex min-h-[44px] items-center gap-1.5 font-display text-sm font-extrabold text-brand"
            >
              {isPaused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
              {isPaused ? t('Lanjutkan', 'Resume') : t('Jeda', 'Pause')}
            </button>
          )}
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-sm border-2 border-ink bg-white">
          <div className="h-full bg-pop transition-[width] duration-300 ease-linear" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleProceed}
          disabled={isRedirecting}
          className={cn(inkButton.base, inkButton.brand, 'flex-1 disabled:opacity-70')}
        >
          {isRedirecting ? t('Mengalihkan...', 'Redirecting...') : t('Lanjut ke tujuan', 'Continue')}
          {!isRedirecting && <ArrowRight className="h-5 w-5" aria-hidden="true" />}
        </button>
        <Link href="/" className={cn(inkButton.base, inkButton.sheet)}>
          {t('Batal', 'Cancel')}
        </Link>
      </div>
    </>,
  );
}
