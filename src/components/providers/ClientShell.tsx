"use client";

/**
 * ClientShell — lazy-loads heavy, client-only layout components.
 * This lives in a "use client" file so that `ssr: false` is permitted.
 * It is used inside layout.tsx (which is a Server Component).
 */

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';

function safeDynamic<T extends React.ComponentType<any>>(
  importFn: () => Promise<{ default: T } | T>
) {
  return dynamic(
    async () => {
      try {
        return await importFn();
      } catch (err) {
        try {
          await new Promise((resolve) => setTimeout(resolve, 350));
          return await importFn();
        } catch (retryErr) {
          console.warn('Chunk load error caught safely in ClientShell, falling back:', retryErr);
          return { default: (() => null) as unknown as T };
        }
      }
    },
    { ssr: false, loading: () => null }
  );
}

const WebVitalsReporter = safeDynamic(
  () => import('@/components/utils/WebVitalsReporter').then(m => ({ default: m.WebVitalsReporter }))
);
const ServiceWorkerRegistrar = safeDynamic(
  () => import('@/components/utils/ServiceWorkerRegistrar').then(m => ({ default: m.ServiceWorkerRegistrar }))
);
const CommandPalette = safeDynamic(
  () => import('@/components/features/CommandPalette').then(m => ({ default: m.CommandPalette }))
);
import { DynamicIslandNotification } from '@/components/features/DynamicIslandNotification';
import { ZoomOverlay } from '@/components/site/zoom-link';

const ScrollProgressButton = safeDynamic(
  () => import('@/components/layout/ScrollProgressButton').then(m => ({ default: m.ScrollProgressButton }))
);
const DeveloperTerminal = safeDynamic(
  () => import('@/components/features/DeveloperTerminal').then(m => ({ default: m.DeveloperTerminal }))
);
const AchievementModal = safeDynamic(
  () => import('@/components/features/AchievementModal').then(m => ({ default: m.AchievementModal }))
);

export function ClientShell() {
  const [isIdle, setIsIdle] = useState(false);
  const isAdmin = usePathname()?.startsWith('/admin');

  useEffect(() => {
    // Auto-reload once if an outdated deployment chunk, stylesheet, or hydration mismatch fails with 404
    const handleChunkError = (event: ErrorEvent | PromiseRejectionEvent) => {
      const error = 'reason' in event ? event.reason : event.error;
      const message = error?.message || (event as ErrorEvent).message || '';
      const isChunkOrCssError =
        message.includes('Loading chunk') ||
        message.includes('ChunkLoadError') ||
        message.includes('Failed to fetch dynamically imported module') ||
        message.includes('Refused to apply style') ||
        message.includes('Minified React error #418') ||
        message.includes('Minified React error #423') ||
        message.includes('Hydration failed');

      if (isChunkOrCssError) {
        try {
          if ('caches' in window) {
            caches.keys().then((keys) => {
              keys.forEach((k) => caches.delete(k));
            });
          }
          const lastReload = sessionStorage.getItem('chunk_error_reload');
          const now = Date.now();
          if (!lastReload || now - Number(lastReload) > 12000) {
            sessionStorage.setItem('chunk_error_reload', String(now));
            window.location.reload();
          }
        } catch (e) {
          window.location.reload();
        }
      }
    };

    window.addEventListener('error', handleChunkError, true);
    window.addEventListener('unhandledrejection', handleChunkError);

    if ('requestIdleCallback' in window) {
      const handle = (window as any).requestIdleCallback(() => setIsIdle(true), { timeout: 3000 });
      return () => {
        window.removeEventListener('error', handleChunkError, true);
        window.removeEventListener('unhandledrejection', handleChunkError);
        (window as any).cancelIdleCallback?.(handle);
      };
    } else {
      const timer = setTimeout(() => setIsIdle(true), 1500);
      return () => {
        window.removeEventListener('error', handleChunkError, true);
        window.removeEventListener('unhandledrejection', handleChunkError);
        clearTimeout(timer);
      };
    }
  }, []);

  return (
    <>
      <DynamicIslandNotification />
      {/* Search opens another page at once. In /admin that would throw typed text away. */}
      {!isAdmin && <CommandPalette />}
      <DeveloperTerminal />
      <AchievementModal />
      {/* The lists in /admin have their edit and delete buttons in this corner on a phone. */}
      {!isAdmin && <ScrollProgressButton />}
      <ZoomOverlay />
      {isIdle && (
        <>
          <WebVitalsReporter />
          <ServiceWorkerRegistrar />
        </>
      )}
    </>
  );
}
