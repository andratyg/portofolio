'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

export const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';

export type TurnstileApi = {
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
  reset?: (widgetId?: string) => void;
  remove?: (widgetId?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | null = null;
let onloadSequence = 0;

function hasTurnstileRender(api: unknown): api is TurnstileApi {
  return Boolean(api && typeof api === 'object' && typeof (api as TurnstileApi).render === 'function');
}

export function loadTurnstileScript(): Promise<TurnstileApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Turnstile requires a browser environment'));
  }

  if (hasTurnstileRender(window.turnstile)) {
    return Promise.resolve(window.turnstile);
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
    );

    if (
      existing &&
      (existing.dataset.turnstileState === 'error' || existing.dataset.turnstileState === 'loaded')
    ) {
      existing.remove();
    }

    const activeExisting =
      existing &&
      existing.dataset.turnstileState !== 'error' &&
      existing.dataset.turnstileState !== 'loaded'
        ? existing
        : null;
    const script = activeExisting ?? document.createElement('script');
    const win = window as unknown as Record<string, unknown>;
    const callbackName = activeExisting ? null : `__naraTurnstileOnload_${++onloadSequence}`;
    let settled = false;

    const removeListeners = () => {
      script.removeEventListener('load', handleLoad);
      script.removeEventListener('error', handleError);
    };

    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

    const removeCallback = () => {
      if (fallbackTimer !== undefined) {
        clearTimeout(fallbackTimer);
        fallbackTimer = undefined;
      }
      if (callbackName) {
        try {
          delete win[callbackName];
        } catch {
          win[callbackName] = undefined;
        }
      }
    };

    const fail = (message: string) => {
      if (settled) return;
      settled = true;
      removeListeners();
      removeCallback();
      script.dataset.turnstileState = 'error';
      script.remove();
      scriptPromise = null;
      reject(new Error(message));
    };

    const settleLoaded = (source: 'load' | 'onload') => {
      if (settled) return;
      if (hasTurnstileRender(window.turnstile)) {
        settled = true;
        removeListeners();
        if (source === 'onload') {
          removeCallback();
        } else if (callbackName) {
          // Turnstile checks window[callbackName] asynchronously after script load;
          // keep a self-cleaning no-op until invoked or timed out.
          win[callbackName] = removeCallback;
          fallbackTimer = setTimeout(removeCallback, 5000);
        }
        script.dataset.turnstileState = 'loaded';
        scriptPromise = null;
        resolve(window.turnstile);
      } else {
        fail('Turnstile API unavailable after script load');
      }
    };

    const handleLoad = () => settleLoaded('load');
    const handleOnload = () => settleLoaded('onload');
    const handleError = () => fail('Failed to load Turnstile script');

    if (callbackName) {
      win[callbackName] = handleOnload;
    }

    script.addEventListener('load', handleLoad, { once: true });
    script.addEventListener('error', handleError, { once: true });

    if (!activeExisting) {
      script.src = `${TURNSTILE_SCRIPT_SRC}&onload=${callbackName}`;
      script.async = true;
      script.defer = true;
      script.dataset.turnstileState = 'loading';
      document.head.appendChild(script);
    }
  });

  return scriptPromise;
}

export interface MountTurnstileWidgetOptions {
  api: TurnstileApi;
  container: HTMLElement;
  siteKey: string;
  theme?: 'light' | 'dark' | 'auto';
  isCancelled: () => boolean;
  onToken: (token: string) => void;
  onErrorChange: (hasError: boolean) => void;
}

export function mountTurnstileWidget({
  api,
  container,
  siteKey,
  theme = 'light',
  isCancelled,
  onToken,
  onErrorChange,
}: MountTurnstileWidgetOptions): string | null {
  if (isCancelled()) return null;
  if (!hasTurnstileRender(api)) {
    onErrorChange(true);
    onToken('');
    return null;
  }

  try {
    onErrorChange(false);
    const widgetId = api.render(container, {
      sitekey: siteKey,
      theme,
      callback: (token: string) => {
        if (isCancelled()) return;
        onErrorChange(false);
        onToken(token);
      },
      'expired-callback': () => {
        if (isCancelled()) return;
        onToken('');
      },
      'error-callback': () => {
        if (isCancelled()) return;
        onErrorChange(true);
        onToken('');
      },
      'timeout-callback': () => {
        if (isCancelled()) return;
        onToken('');
      },
    });

    if (isCancelled()) {
      if (typeof widgetId === 'string' && widgetId.length > 0 && typeof api.remove === 'function') {
        try {
          api.remove(widgetId);
        } catch {
          // Ignore teardown errors if the script already removed the node.
        }
      }
      return null;
    }

    if (typeof widgetId !== 'string' || widgetId.length === 0) {
      onErrorChange(true);
      onToken('');
      return null;
    }

    return widgetId;
  } catch {
    if (!isCancelled()) {
      onErrorChange(true);
      onToken('');
    }
    return null;
  }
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

    loadTurnstileScript()
      .then((api) => {
        if (cancelled || !containerRef.current || widgetIdRef.current !== null) return;
        widgetIdRef.current = mountTurnstileWidget({
          api,
          container: containerRef.current,
          siteKey: SITE_KEY,
          theme,
          isCancelled: () => cancelled,
          onToken: (token) => onTokenRef.current(token),
          onErrorChange: setHasError,
        });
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
      if (widgetId !== null && typeof window.turnstile?.remove === 'function') {
        try {
          window.turnstile.remove(widgetId);
        } catch {
          // Ignore teardown errors if the script already removed the node.
        }
      }
      onTokenRef.current('');
    };
  }, [theme]);

  useEffect(() => {
    if (!SITE_KEY || mountedResetKeyRef.current === resetKey) return;
    mountedResetKeyRef.current = resetKey;
    onTokenRef.current('');
    setHasError(false);
    const widgetId = widgetIdRef.current;
    if (widgetId !== null && typeof window.turnstile?.reset === 'function') {
      try {
        window.turnstile.reset(widgetId);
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
