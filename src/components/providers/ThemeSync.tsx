"use client";

import { useEffect, useRef } from 'react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useTheme, themes } from '@/components/providers/ThemeContext';

/**
 * ThemeSync — Client-side theme precedence coordinator.
 * 
 * Precedence Rule:
 * 1. If visitor hasn't manually changed theme (no 'karyapro-theme-changed-at'): Admin's broadcast theme applies.
 * 2. If visitor manually changes theme: Visitor's choice is respected and saved with timestamp.
 * 3. If admin broadcasts a new theme (adminUpdatedAt > userChangedAt): Overrides visitor's saved theme.
 * 4. If visitor manually changes theme after override: Visitor's new choice is respected again.
 */
export function ThemeSync() {
  const { profile } = useProjectStore();
  const { theme, setTheme } = useTheme();
  const lastProcessedRef = useRef<string | null>(null);

  useEffect(() => {
    const adminTheme = profile?.defaultTheme;
    if (!adminTheme || !themes.includes(adminTheme)) return;

    const adminTimeStr = profile.themeUpdatedAt;
    const adminTime = adminTimeStr ? new Date(adminTimeStr).getTime() : 0;

    const broadcastKey = `${adminTheme}-${adminTimeStr || 'default'}`;
    if (lastProcessedRef.current === broadcastKey) return;

    if (typeof window === 'undefined') return;

    const userChangedAtStr = localStorage.getItem('karyapro-theme-changed-at');
    const userTime = userChangedAtStr ? new Date(userChangedAtStr).getTime() : 0;

    // PRECEDENCE ENGINE
    if (!userChangedAtStr || (adminTime > 0 && adminTime > userTime)) {
      lastProcessedRef.current = broadcastKey;
      if (theme !== adminTheme) {
        setTheme(adminTheme, false);
      }
      localStorage.setItem('karyapro-theme', adminTheme);
      localStorage.setItem('karyapro-theme-autodisabled', 'true');
    } else {
      lastProcessedRef.current = broadcastKey;
    }
  }, [profile?.defaultTheme, profile?.themeUpdatedAt, theme, setTheme]);

  return null;
}
