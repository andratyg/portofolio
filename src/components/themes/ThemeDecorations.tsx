"use client";

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useTheme } from '../providers/ThemeContext';

/**
 * Resilient dynamic importer:
 * Automatically retries once after 350ms if Webpack chunk loading fails (e.g. dev server recompilation),
 * and falls back to a clean null component to prevent crashing the entire application with ChunkLoadError.
 */
function safeDynamic<T extends React.ComponentType<any>>(importFn: () => Promise<{ default: T } | T>) {
  return dynamic(
    async () => {
      try {
        return await importFn();
      } catch (err) {
        try {
          await new Promise((resolve) => setTimeout(resolve, 350));
          return await importFn();
        } catch (retryErr) {
          console.warn('Theme decoration chunk load error caught safely, falling back:', retryErr);
          return { default: (() => null) as unknown as T };
        }
      }
    },
    { ssr: false, loading: () => null }
  );
}

const ImlekDecorations = safeDynamic(() => import('./ImlekDecorations'));
const RamadanDecorations = safeDynamic(() => import('./RamadanDecorations'));
const NatalDecorations = safeDynamic(() => import('./NatalDecorations'));
const CoffeeDecorations = safeDynamic(() => import('./CoffeeDecorations'));
const SunsetDecorations = safeDynamic(() => import('./SunsetDecorations'));
const LiquidGlassDecorations = safeDynamic(() => import('./LiquidGlassDecorations'));

export default function ThemeDecorations() {
  const pathname = usePathname();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  // Never load or render background particle canvases inside admin dashboard
  if (pathname?.startsWith('/admin')) return null;

  return (
    <>
      {/* Seasonal & Modern Ambient Canvases */}
      {theme === 'imlek' && <ImlekDecorations />}
      {theme === 'ramadan' && <RamadanDecorations />}
      {theme === 'natal' && <NatalDecorations />}
      {theme === 'catppuccin' && <CoffeeDecorations />}
      {theme === 'sunset' && <SunsetDecorations />}
      {theme === 'liquid' && <LiquidGlassDecorations />}
    </>
  );
}
