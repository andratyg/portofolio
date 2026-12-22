"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, Leaf, Moon, Palette, PenTool, type LucideIcon } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';
import {
  DEFAULT_THEME,
  READY_THEME_IDS,
  THEMES,
  THEME_COOKIE,
  THEME_COOKIE_MAX_AGE,
  resolveTheme,
  type ThemeId,
} from '@/themes/registry';

const READY = THEMES.filter((theme) => READY_THEME_IDS.includes(theme.id));
const MENU_ID = 'homepage-theme-menu';

/** On a phone the theme button wears the active theme's icon, so a switch is visible at once. */
const THEME_ICON: Partial<Record<ThemeId, LucideIcon>> = {
  meja: PenTool,
  malam: Moon,
  'kamar-gelap': Camera,
  kaset: Leaf,
};

/** Set just before the reload, so the next page can show which theme it switched to. */
const JUST_SWITCHED = 'nara-tema-baru';

/**
 * Navbar menu for the homepage theme. The choice goes in a cookie and the page
 * reloads, so the server sends the chosen theme in the first HTML (no flash of
 * the default theme). The navbar only loads this once two themes are ready.
 */
export function ThemePicker() {
  const { language } = useLanguage();
  const t = useT();
  const { play } = useAudioFX();
  const [current, setCurrent] = useState<ThemeId>(DEFAULT_THEME);
  const [switched, setSwitched] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // The head script has already set data-tema from the cookie.
  useEffect(() => {
    setCurrent(resolveTheme(document.documentElement.dataset.tema));
    try {
      if (!sessionStorage.getItem(JUST_SWITCHED)) return;
      sessionStorage.removeItem(JUST_SWITCHED);
    } catch {
      return;
    }
    setSwitched(true);
    const timer = window.setTimeout(() => setSwitched(false), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    itemRefs.current[READY.findIndex((theme) => theme.id === current)]?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onEscape);
    };
  }, [menuOpen, current]);

  if (READY.length < 2) return null;

  const choose = (value: string) => {
    const next = resolveTheme(value);
    if (next === current) {
      setMenuOpen(false);
      return;
    }
    play('click');
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=${THEME_COOKIE_MAX_AGE}; samesite=lax`;
    try {
      sessionStorage.setItem(JUST_SWITCHED, '1');
    } catch {
      // Private mode without storage: the icon still shows the new theme.
    }
    window.location.reload();
  };

  const nextTheme = READY[(READY.findIndex((theme) => theme.id === current) + 1) % READY.length];
  const nextName = language === 'id' ? nextTheme.nameId : nextTheme.nameEn;
  const currentTheme = READY.find((theme) => theme.id === current) ?? READY[0];
  const currentName = language === 'id' ? currentTheme.nameId : currentTheme.nameEn;
  const CurrentIcon = THEME_ICON[current] ?? Palette;

  const focusItem = (index: number) => {
    const wrapped = (index + READY.length) % READY.length;
    itemRefs.current[wrapped]?.focus();
  };

  return (
    <>
      <div className="relative md:hidden">
        <button
          type="button"
          onClick={() => choose(nextTheme.id)}
          aria-label={t(`Tema sekarang ${currentName}. Ganti ke ${nextName}`, `Theme: ${currentName}. Switch to ${nextName}`)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md border-2 border-transparent text-white transition-colors hover:border-white/40 hover:bg-white/10"
        >
          <CurrentIcon key={current} className={cn('h-5 w-5', switched && 'theme-icon-pop')} aria-hidden="true" />
        </button>
        <p
          aria-live="polite"
          className={cn(
            'pointer-events-none absolute right-0 top-full mt-2 whitespace-nowrap rounded-md border-2 border-ink bg-pop px-2.5 py-1 font-display text-xs font-extrabold text-ink transition-opacity duration-300',
            switched ? 'opacity-100' : 'opacity-0',
          )}
        >
          {switched ? currentName : ''}
        </p>
      </div>
      <div ref={wrapperRef} className="relative hidden md:block">
        <button
          ref={triggerRef}
          type="button"
          aria-label={t('Ganti tema', 'Change theme')}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-controls={MENU_ID}
          data-state={menuOpen ? 'open' : 'closed'}
          onClick={() => setMenuOpen((open) => !open)}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            event.preventDefault();
            setMenuOpen(true);
          }}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md border-2 border-transparent text-white transition-colors hover:border-white/40 hover:bg-white/10 data-[state=open]:border-white/40 data-[state=open]:bg-white/10"
        >
          <Palette className="h-5 w-5" aria-hidden="true" />
        </button>
        {menuOpen && (
          <div
            id={MENU_ID}
            role="menu"
            aria-label={t('Tema beranda', 'Homepage theme')}
            className="absolute right-0 top-full z-[60] mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-md border-2 border-ink bg-sheet text-ink shadow-ink"
          >
            <p className="border-b-2 border-ink bg-ink px-4 py-2 font-code text-xs text-white">
              {t('Tema beranda', 'Homepage theme')}
            </p>
            <div className="p-1.5">
              {READY.map((theme, index) => (
                <button
                  key={theme.id}
                  ref={(element) => { itemRefs.current[index] = element; }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={current === theme.id}
                  tabIndex={current === theme.id ? 0 : -1}
                  onClick={() => choose(theme.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      focusItem(index + 1);
                    } else if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      focusItem(index - 1);
                    } else if (event.key === 'Home') {
                      event.preventDefault();
                      focusItem(0);
                    } else if (event.key === 'End') {
                      event.preventDefault();
                      focusItem(READY.length - 1);
                    }
                  }}
                  className="flex min-h-[52px] w-full cursor-pointer select-none items-center gap-3 rounded px-3 py-2 text-left outline-none hover:bg-pop focus-visible:bg-pop"
                >
                  <span className="flex-1">
                    <span className="block font-display text-sm font-extrabold">
                      {language === 'id' ? theme.nameId : theme.nameEn}
                    </span>
                    <span className="block text-xs text-ink-muted">
                      {language === 'id' ? theme.noteId : theme.noteEn}
                    </span>
                  </span>
                  {current === theme.id && <Check className="h-4 w-4" aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
