"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { SITE_THEME_KEY, isSiteTheme, type SiteTheme } from '@/lib/site-theme';

// `theme` stays 'light' for the shadcn/admin callers that read it. The site's
// own themes (Meja Nara, Ruang gelap) are `siteTheme`; see DESIGN.md.
export type Theme = 'light';

interface ThemeContextType {
  theme: Theme;
  siteTheme: SiteTheme;
  setSiteTheme: (next: SiteTheme) => void;
}

const ThemeContext = createContext<ThemeContextType>({ theme: 'light', siteTheme: 'meja', setSiteTheme: () => {} });

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => unknown };

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // The server always renders Meja Nara. The inline script in layout.tsx has
  // already put the saved theme on <html> (and hidden the page if it differs),
  // so the first client effect switches before the page is revealed.
  const [siteTheme, setState] = useState<SiteTheme>('meja');

  useEffect(() => {
    const saved = document.documentElement.dataset.siteTheme;
    if (isSiteTheme(saved) && saved !== 'meja') setState(saved);
  }, []);

  useEffect(() => {
    // The server renders Indonesian and Meja Nara. The inline script in
    // layout.tsx hides the page when the visitor needs English or another
    // theme; reveal it once the tree re-rendered. rAF pauses in background
    // tabs, so a timeout backs it up.
    const reveal = () => document.documentElement.classList.remove('pre-hydration-swap');
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(reveal);
    });
    const timeout = window.setTimeout(reveal, 150);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(timeout);
    };
  }, []);

  const setSiteTheme = useCallback((next: SiteTheme) => {
    const apply = () => {
      document.documentElement.dataset.siteTheme = next;
      // Synchronous, so the view transition captures the new layout.
      flushSync(() => setState(next));
    };
    try {
      localStorage.setItem(SITE_THEME_KEY, next);
    } catch {
      // Private mode: the choice lasts until the tab closes.
    }
    const doc = document as ViewTransitionDocument;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // A short cross-fade between themes where the browser supports it.
    if (doc.startViewTransition && !reduce) doc.startViewTransition(apply);
    else apply();
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: 'light', siteTheme, setSiteTheme }}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
