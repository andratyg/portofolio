"use client";

import React, { createContext, useContext, useEffect } from 'react';

// The site ships a single light theme (see DESIGN.md). This provider stays so
// existing `useTheme()` callers keep working while they read a constant.
export type Theme = 'light';

interface ThemeContextType {
  theme: Theme;
}

const ThemeContext = createContext<ThemeContextType>({ theme: 'light' });

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    // The server renders Indonesian. The inline script in layout.tsx hides the
    // page when the visitor needs English; reveal it once the tree re-rendered.
    // rAF pauses in background tabs, so a timeout backs it up.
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

  return <ThemeContext.Provider value={{ theme: 'light' }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
