"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { CursorGlyph } from '@/components/site/canvas';
import { inkButton, useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

/**
 * The 404 and error pages: an empty frame on the canvas, the "Nara" cursor
 * pointing at it, and the way back. Standalone, without navbar or footer.
 */

const ROUTES = [
  { href: '/projects', id: 'Karya', en: 'Work' },
  { href: '/blog', id: 'Blog', en: 'Blog' },
  { href: '/experience', id: 'Riwayat', en: 'Journey' },
  { href: '/certificates', id: 'Sertifikat', en: 'Certificates' },
  { href: '/about', id: 'Tentang', en: 'About' },
  { href: '/contact', id: 'Kontak', en: 'Contact' },
  { href: '/guestbook', id: 'Buku tamu', en: 'Guestbook' },
];

/** The page whose path is closest to the one typed, e.g. /proj leads to /projects. */
function useClosestRoute() {
  const [route, setRoute] = useState<(typeof ROUTES)[number] | null>(null);
  useEffect(() => {
    const path = window.location.pathname.toLowerCase().replace(/^\/+/, '');
    if (path.length < 3) return;
    const head = path.split('/')[0];
    setRoute(ROUTES.find((r) => head.includes(r.href.slice(1)) || r.href.slice(1).startsWith(head.slice(0, 4))) ?? null);
  }, []);
  return route;
}

function EmptyFrame({ code, label }: { code: string; label: string }) {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <p className="mb-1.5 font-code text-sm text-brand-soft"># {label}</p>
      <div className="relative grid aspect-[4/3] place-items-center border-2 border-dashed border-white/70">
        <span className="font-display text-[clamp(5rem,18vw,9rem)] font-extrabold leading-none tracking-[-0.06em] text-white">{code}</span>
        {['-left-[7px] -top-[7px]', '-right-[7px] -top-[7px]', '-bottom-[7px] -left-[7px]', '-bottom-[7px] -right-[7px]'].map((pos) => (
          <span key={pos} aria-hidden="true" className={cn('absolute h-3.5 w-3.5 border-2 border-ink bg-white', pos)} />
        ))}
        <span aria-hidden="true" className="cursor-fly absolute -bottom-10 -right-4 flex flex-col items-start sm:-right-14" style={{ '--d': '0.3s' } as React.CSSProperties}>
          <CursorGlyph name="Nara" />
        </span>
      </div>
    </div>
  );
}

export function MissingPage() {
  const t = useT();
  const closest = useClosestRoute();
  return (
    <main id="main" className="canvas-dots flex min-h-screen items-center bg-brand px-4 py-20 text-white">
      <div className="mx-auto w-full max-w-3xl text-center">
        <EmptyFrame code="404" label={t('frame tidak ditemukan', 'frame not found')} />
        <h1 className="mt-16 font-display text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-tight tracking-[-0.03em]">
          {t('Halaman ini kosong', 'This page is empty')}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-brand-soft">
          {t('Mungkin alamatnya salah ketik, atau halamannya sudah dipindah.', 'The address may be mistyped, or the page has moved.')}
        </p>

        {closest && (
          <p className="mt-6 font-hand text-2xl text-pop">
            {t('mungkin maksudnya', 'did you mean')}{' '}
            <Link href={closest.href} className="underline decoration-2 underline-offset-4">
              {closest.href}
            </Link>
            ?
          </p>
        )}

        <div className="mt-8 flex justify-center">
          <Link href="/" className={cn(inkButton.base, inkButton.pop)}>
            {t('Kembali ke beranda', 'Back to home')}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label={t('Halaman lain', 'Other pages')} className="mt-10">
          <ul className="flex flex-wrap justify-center gap-2">
            {ROUTES.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="ink-box ink-press inline-flex min-h-[44px] items-center bg-sheet px-3 font-display text-sm font-extrabold text-ink">
                  {t(r.id, r.en)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}

export function BrokenPage({ reset, digest }: { reset: () => void; digest?: string }) {
  const t = useT();
  return (
    <main id="main" className="canvas-dots flex min-h-screen items-center bg-brand px-4 py-20 text-white">
      <div className="mx-auto w-full max-w-3xl text-center">
        <EmptyFrame code="500" label={t('frame gagal dimuat', 'frame failed to load')} />
        <h1 className="mt-16 font-display text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-tight tracking-[-0.03em]">
          {t('Ada yang rusak di halaman ini', 'Something broke on this page')}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-brand-soft">
          {t('Bukan salahmu. Coba muat ulang; kalau masih rusak, kembali ke beranda.', "It's not you. Try loading it again; if it is still broken, head back home.")}
        </p>
        {digest && <p className="mt-3 font-code text-sm text-brand-soft">{t('kode', 'code')}: {digest}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button type="button" onClick={reset} className={cn(inkButton.base, inkButton.pop)}>
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            {t('Muat ulang', 'Try again')}
          </button>
          <Link href="/" className={cn(inkButton.base, inkButton.sheet)}>
            {t('Ke beranda', 'Go home')}
          </Link>
        </div>
      </div>
    </main>
  );
}
