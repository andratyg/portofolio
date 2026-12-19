'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';

type TurnstileApi = {
  ready?: (cb: () => void) => void;
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: 'light' | 'dark' | 'auto';
      callback: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
      'timeout-callback'?: () => void;
    }
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstileScript(): Promise<TurnstileApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Turnstile requires a browser environment'));
  }

  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
    );

    const resolveIfReady = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        scriptPromise = null;
        reject(new Error('Turnstile API unavailable after script load'));
      }
    };

    const handleError = () => {
      scriptPromise = null;
      reject(new Error('Failed to load Turnstile script'));
    };

    if (existing) {
      if (window.turnstile) {
        resolve(window.turnstile);
        return;
      }
      existing.addEventListener('load', resolveIfReady, { once: true });
      existing.addEventListener('error', handleError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', resolveIfReady, { once: true });
    script.addEventListener('error', handleError, { once: true });
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export function isTurnstileClientEnabled(): boolean {
  return Boolean(SITE_KEY);
}

interface TurnstileFieldProps {
  onToken: (token: string) => void;
  resetKey?: number;
  theme?: 'light' | 'dark' | 'auto';
  className?: string;
}

export function TurnstileField({
  onToken,
  resetKey = 0,
  theme = 'light',
  className,
}: TurnstileFieldProps) {
  const t = useT();
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  const mountedResetKeyRef = useRef(resetKey);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!SITE_KEY || !containerRef.current) return;

    let cancelled = false;

    const mountWidget = (api: TurnstileApi) => {
      if (cancelled || !containerRef.current || widgetIdRef.current !== null) return;
      try {
        widgetIdRef.current = api.render(containerRef.current, {
          sitekey: SITE_KEY,
          theme,
          callback: (token: string) => {
            if (cancelled) return;
            setHasError(false);
            onTokenRef.current(token);
          },
          'expired-callback': () => {
            if (cancelled) return;
            onTokenRef.current('');
          },
          'error-callback': () => {
            if (cancelled) return;
            setHasError(true);
            onTokenRef.current('');
          },
          'timeout-callback': () => {
            if (cancelled) return;
            onTokenRef.current('');
          },
        });
      } catch {
        if (!cancelled) {
          setHasError(true);
          onTokenRef.current('');
        }
      }
    };

    loadTurnstileScript()
      .then((api) => {
        if (cancelled) return;
        if (typeof api.ready === 'function') {
          api.ready(() => mountWidget(api));
        } else {
          mountWidget(api);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasError(true);
          onTokenRef.current('');
        }
      });

    return () => {
      cancelled = true;
      const widgetId = widgetIdRef.current;
      widgetIdRef.current = null;
      if (widgetId !== null) {
        try {
          window.turnstile?.remove(widgetId);
        } catch {
          // Ignore teardown errors if the script already removed the node.
        }
      }
    };
  }, [theme]);

  useEffect(() => {
    if (!SITE_KEY || mountedResetKeyRef.current === resetKey) return;
    mountedResetKeyRef.current = resetKey;
    onTokenRef.current('');
    setHasError(false);
    const widgetId = widgetIdRef.current;
    if (widgetId !== null) {
      try {
        window.turnstile?.reset(widgetId);
      } catch {
        setHasError(true);
      }
    }
  }, [resetKey]);

  if (!SITE_KEY) return null;

  return (
    <div className={cn('space-y-1.5', className)}>
      <div ref={containerRef} />
      {hasError && (
        <p role="alert" className="text-xs font-medium text-ink">
          {t(
            'Verifikasi keamanan gagal dimuat. Muat ulang halaman atau nonaktifkan pemblokir skrip.',
            'Security check could not load. Reload the page or disable script blockers.'
          )}
        </p>
      )}
    </div>
  );
}
