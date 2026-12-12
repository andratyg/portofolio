"use client";

import React, { useEffect, useState } from 'react';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { Camera, Check, Disc3, Moon, Palette, PenTool, type LucideIcon } from 'lucide-react';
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

/** On a phone the theme button wears the active theme's icon, so a switch is visible at once. */
const THEME_ICON: Partial<Record<ThemeId, LucideIcon>> = {
  meja: PenTool,
  malam: Moon,
  'kamar-gelap': Camera,
  kaset: Disc3,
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

  if (READY.length < 2) return null;

  const choose = (value: string) => {
    const next = resolveTheme(value);
    if (next === current) return;
    play('click');
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=${THEME_COOKIE_MAX_AGE}; samesite=lax`;
    try {
      sessionStorage.setItem(JUST_SWITCHED, '1');
    } catch {
      // Private mode without storage: the icon still shows the new theme.
    }
    window.location.reload();
  };

  // On a phone one tap goes straight to the next theme, with no menu to open.
  const nextTheme = READY[(READY.findIndex((theme) => theme.id === current) + 1) % READY.length];
  const nextName = language === 'id' ? nextTheme.nameId : nextTheme.nameEn;
  const currentTheme = READY.find((theme) => theme.id === current) ?? READY[0];
  const currentName = language === 'id' ? currentTheme.nameId : currentTheme.nameEn;
  const CurrentIcon = THEME_ICON[current] ?? Palette;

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
        {/* After a switch, the new theme's name shows under the button for a moment. */}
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
      <div className="hidden md:block">
        <Menu.Root>
          <Menu.Trigger
            aria-label={t('Ganti tema', 'Change theme')}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border-2 border-transparent text-white transition-colors hover:border-white/40 hover:bg-white/10 data-[state=open]:border-white/40 data-[state=open]:bg-white/10"
          >
            <Palette className="h-5 w-5" aria-hidden="true" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Content
              align="end"
              sideOffset={10}
              className="z-[60] w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-md border-2 border-ink bg-sheet text-ink shadow-ink"
            >
              <Menu.Label className="border-b-2 border-ink bg-ink px-4 py-2 font-code text-xs text-white">
                {t('Tema beranda', 'Homepage theme')}
              </Menu.Label>
              <Menu.RadioGroup value={current} onValueChange={choose} className="p-1.5">
                {READY.map((theme) => (
                  <Menu.RadioItem
                    key={theme.id}
                    value={theme.id}
                    className="flex min-h-[52px] cursor-pointer select-none items-center gap-3 rounded px-3 py-2 outline-none data-[highlighted]:bg-pop"
                  >
                    <span className="flex-1">
                      <span className="block font-display text-sm font-extrabold">
                        {language === 'id' ? theme.nameId : theme.nameEn}
                      </span>
                      <span className="block text-xs text-ink-muted">
                        {language === 'id' ? theme.noteId : theme.noteEn}
                      </span>
                    </span>
                    <Menu.ItemIndicator>
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </Menu.ItemIndicator>
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu.Content>
          </Menu.Portal>
        </Menu.Root>
      </div>
    </>
  );
}
