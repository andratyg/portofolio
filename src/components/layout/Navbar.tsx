"use client";

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { Menu, Search, X } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useT } from '@/components/site/ui';
import { READY_THEME_IDS, isHomePath } from '@/themes/registry';
import { cn } from '@/lib/utils';

// Its own chunk, and none at all while Meja Nara is the only ready theme, so the
// dropdown code is not sent with every page before there is anything to pick.
const ThemePicker =
  READY_THEME_IDS.length > 1
    ? dynamic(() => import('@/components/site/theme-picker').then((m) => m.ThemePicker))
    : () => null;

const NAV: ReadonlyArray<{
  anchor: string;
  route: string;
  id: string;
  en: string;
  externalRoute?: boolean;
}> = [
  { anchor: 'portfolio', route: '/projects', id: 'Karya', en: 'Work' },
  { anchor: 'journey', route: '/experience', id: 'Riwayat', en: 'Journey' },
  { anchor: 'certificates', route: '/certificates', id: 'Sertifikat', en: 'Certificates' },
  { anchor: 'contact', route: '/contact', id: 'Kontak', en: 'Contact' },
  { anchor: 'cv', route: '/resume', id: 'CV', en: 'CV', externalRoute: true },
];

export const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const t = useT();
  const reduce = useReducedMotion();
  const isHome = isHomePath(pathname);

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const taps = useRef(0);
  const tapTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Highlight the section currently in the middle of the screen.
  useEffect(() => {
    if (!isHome) return;
    const sections = NAV.filter((n) => !n.externalRoute)
      .map((n) => document.getElementById(n.anchor))
      .filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [isHome, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  // Five quick taps on the logo open the admin login (kept from the old navbar).
  const onLogo = () => {
    taps.current += 1;
    window.clearTimeout(tapTimer.current);
    if (taps.current >= 5) {
      taps.current = 0;
      router.push('/admin/login');
      return;
    }
    tapTimer.current = window.setTimeout(() => (taps.current = 0), 1500);
  };

  const hrefFor = (item: (typeof NAV)[number]) =>
    item.externalRoute ? item.route : isHome ? `#${item.anchor}` : item.route;
  const isActive = (item: (typeof NAV)[number]) =>
    item.externalRoute || !isHome ? pathname?.startsWith(item.route) : active === item.anchor;

  const openSearch = () => window.dispatchEvent(new CustomEvent('open-command-palette'));
  const toggleLanguage = () => setLanguage(language === 'id' ? 'en' : 'id');

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:bg-pop focus-visible:px-4 focus-visible:py-2 focus-visible:font-bold focus-visible:text-ink"
      >
        {t('Lewati ke konten', 'Skip to content')}
      </a>

      {/* Like a design tool's toolbar: see-through over the hero canvas, solid ink once you scroll or leave the home page. */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 text-white transition-[background-color,border-color] duration-300',
          !isHome || scrolled || open
            ? 'border-b-2 border-ink bg-ink'
            : 'border-b-2 border-transparent bg-transparent [[data-tema=kaset]_&]:border-ink/40 [[data-tema=kaset]_&]:bg-brand-deep',
        )}
      >
        <nav
          aria-label={t('Navigasi utama', 'Main navigation')}
          className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:gap-4"
        >
          <Link href="/" onClick={onLogo} className="group flex min-h-[44px] items-center gap-3">
            <span className="rounded-md border-2 border-ink bg-pop px-2 py-0.5 font-display text-sm font-extrabold text-ink transition-transform group-hover:-rotate-3">
              NAT
            </span>
            <span className="hidden whitespace-nowrap font-display text-sm font-extrabold sm:inline">Nara Andra Tyaga</span>
            {/* The design-file name belongs to the desk themes, not the darkroom. */}
            <span className="hidden font-code text-xs text-brand-soft lg:inline [[data-tema=kamar-gelap]_&]:!hidden">/ nara.fig</span>
          </Link>

          <ul className="hidden items-center md:flex lg:gap-1">
            {NAV.map((item) => {
              const itemActive = isActive(item);
              const linkClass = cn(
                'relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 font-display text-[15px] font-bold transition-colors lg:px-3',
                itemActive ? 'text-white' : 'text-brand-soft hover:text-white',
              );
              const inner = (
                <>
                  <span className="roll">
                    <span data-text={t(item.id, item.en)}>{t(item.id, item.en)}</span>
                  </span>
                  {itemActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-2 bottom-2 h-[3px] bg-pop lg:inset-x-3"
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    />
                  )}
                </>
              );
              return (
                <li key={item.anchor}>
                  {item.externalRoute ? (
                    <Link
                      href={item.route}
                      aria-current={itemActive ? 'page' : undefined}
                      className={linkClass}
                    >
                      {inner}
                    </Link>
                  ) : (
                    <a
                      href={hrefFor(item)}
                      aria-current={itemActive ? 'true' : undefined}
                      className={linkClass}
                    >
                      {inner}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              aria-label={t('Cari (Ctrl+K)', 'Search (Ctrl+K)')}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border-2 border-transparent text-white transition-colors hover:border-white/40 hover:bg-white/10"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
            <ThemePicker />
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={t('Ganti bahasa ke English', 'Switch language to Bahasa Indonesia')}
              className="inline-flex h-11 min-w-[52px] items-center justify-center rounded-md border-2 border-ink bg-sheet px-2 font-display text-sm font-extrabold text-ink transition-colors hover:bg-pop"
            >
              {language === 'id' ? 'EN' : 'ID'}
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t('Tutup menu', 'Close menu') : t('Buka menu', 'Open menu')}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border-2 border-ink bg-pop text-ink md:hidden"
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="border-t-2 border-white/10 bg-ink md:hidden"
            >
              <ul className="mx-auto flex max-w-6xl flex-col px-4 py-4">
                {NAV.map((item, i) => {
                  const itemActive = isActive(item);
                  const mobileClass = cn(
                    'flex min-h-[56px] items-center gap-4 border-b-2 border-white/10 font-display text-3xl font-extrabold',
                    itemActive ? 'text-pop' : 'text-white',
                  );
                  const inner = (
                    <>
                      <span className="font-code text-sm text-brand-soft tabular-nums">0{i + 1}</span>
                      {t(item.id, item.en)}
                    </>
                  );
                  return (
                    <li key={item.anchor}>
                      {item.externalRoute ? (
                        <Link
                          href={item.route}
                          onClick={() => setOpen(false)}
                          aria-current={itemActive ? 'page' : undefined}
                          className={mobileClass}
                        >
                          {inner}
                        </Link>
                      ) : (
                        <a
                          href={hrefFor(item)}
                          onClick={() => setOpen(false)}
                          aria-current={itemActive ? 'true' : undefined}
                          className={mobileClass}
                        >
                          {inner}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};
