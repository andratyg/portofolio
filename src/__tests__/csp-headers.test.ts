import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import type { FirebaseApp } from 'firebase/app';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('firebase/app-check', () => ({
  initializeAppCheck: vi.fn(),
  ReCaptchaV3Provider: vi.fn(function (this: { siteKey?: string }, siteKey: string) {
    this.siteKey = siteKey;
  }),
  ReCaptchaEnterpriseProvider: vi.fn(function (this: { siteKey?: string }, siteKey: string) {
    this.siteKey = siteKey;
  }),
}));

import * as appCheckSdk from 'firebase/app-check';
import nextConfig from '../../next.config';
import { initFirebaseAppCheck } from '@/lib/firebase-appcheck';
import { middleware } from '@/middleware';
import { TRAP_PATH } from '@/lib/bot-trap';

const initializeAppCheck = appCheckSdk.initializeAppCheck as unknown as ReturnType<typeof vi.fn>;
const ReCaptchaV3Provider = appCheckSdk.ReCaptchaV3Provider as unknown as ReturnType<typeof vi.fn>;
const ReCaptchaEnterpriseProvider = appCheckSdk.ReCaptchaEnterpriseProvider as unknown as ReturnType<typeof vi.fn>;

const savedNodeEnv = process.env.NODE_ENV;
const savedSiteKey = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY;
const savedProvider = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER;
const hadWindow = Object.prototype.hasOwnProperty.call(globalThis, 'window');
const savedWindow = (globalThis as { window?: unknown }).window;

function setEnv(key: string, value: string | undefined) {
  const env = process.env as Record<string, string | undefined>;
  if (value === undefined) {
    delete env[key];
  } else {
    env[key] = value;
  }
}

function setWindow(value: unknown) {
  if (value === undefined) {
    delete (globalThis as { window?: unknown }).window;
  } else {
    Object.defineProperty(globalThis, 'window', {
      value,
      configurable: true,
      writable: true,
    });
  }
}

type HeaderEntry = { key: string; value: string };
type HeaderRule = { source: string; headers: HeaderEntry[] };
type NextConfigLike = {
  headers?: () => Promise<HeaderRule[]>;
  images?: { remotePatterns?: Array<{ protocol?: string; hostname: string }> };
};

function parseCsp(csp: string): Record<string, string[]> {
  const directives: Record<string, string[]> = {};
  for (const part of csp.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [name, ...values] = trimmed.split(/\s+/);
    directives[name] = values;
  }
  return directives;
}

async function loadNextConfig(nodeEnv: 'production' | 'development'): Promise<NextConfigLike> {
  setEnv('NODE_ENV', nodeEnv);
  return nextConfig as NextConfigLike;
}

function loadLayoutDefaultPolicy(origin = 'https://www.naraandratyaga.my.id') {
  const scriptCode = readFileSync(resolve(process.cwd(), 'public/init-tt.js'), 'utf8');

  let captured:
    | {
        createHTML: (input: string) => string;
        createScript: (input: string) => string;
        createScriptURL: (input: string) => string;
      }
    | undefined;

  const context = vm.createContext({
    URL,
    TypeError,
    location: { origin },
    window: {
      trustedTypes: {
        createPolicy: (name: string, policy: NonNullable<typeof captured>) => {
          if (name === 'default') captured = policy;
          return policy;
        },
      },
    },
  });

  vm.runInContext(scriptCode, context);
  if (!captured) {
    throw new Error('Default Trusted Types policy was not registered');
  }
  return captured;
}

function headerValue(rule: HeaderRule | undefined, key: string): string | undefined {
  return rule?.headers.find((h) => h.key.toLowerCase() === key.toLowerCase())?.value;
}

afterEach(() => {
  setEnv('NODE_ENV', savedNodeEnv);
  setEnv('NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY', savedSiteKey);
  setEnv('NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER', savedProvider);
  if (hadWindow) {
    setWindow(savedWindow);
  } else {
    setWindow(undefined);
  }
  vi.clearAllMocks();
});

describe('next.config.ts security headers and CSP', () => {
  it('allows Turnstile and Firebase App Check origins without breaking Trusted Types in production', async () => {
    const config = await loadNextConfig('production');
    const rules = (await config.headers?.()) ?? [];
    const globalRule = rules.find((r) => r.source === '/:path*');
    expect(globalRule).toBeDefined();

    const csp = headerValue(globalRule, 'Content-Security-Policy');
    expect(csp).toBeTruthy();
    const directives = parseCsp(csp!);

    for (const directive of ['script-src', 'script-src-elem']) {
      expect(directives[directive]).toContain('https://challenges.cloudflare.com');
      expect(directives[directive]).toContain('https://www.google.com/recaptcha/');
      expect(directives[directive]).toContain('https://www.gstatic.com/recaptcha/');
      expect(directives[directive]).not.toContain("'unsafe-eval'");
    }

    expect(directives['frame-src']).toContain('https:');
    expect(directives['frame-src']).toContain('https://open.spotify.com');
    expect(directives['frame-src']).toContain('https://*.firebaseapp.com');
    expect(directives['frame-src']).toContain('https://*.google.com');
    expect(directives['frame-src']).toContain('https://apis.google.com');
    expect(directives['frame-src']).toContain('https://challenges.cloudflare.com');
    expect(directives['frame-src']).toContain('https://www.google.com/recaptcha/');

    expect(directives['connect-src']).toContain('https://challenges.cloudflare.com');
    expect(directives['connect-src']).toContain('https://www.google.com/recaptcha/');
    expect(directives['connect-src']).toContain('https://www.gstatic.com/recaptcha/');
    expect(directives['connect-src']).toContain('https://content-firebaseappcheck.googleapis.com');

    expect(directives['require-trusted-types-for']).toEqual(["'script'"]);
    expect(directives['trusted-types']).toEqual([
      'default',
      'nextjs#bundler',
      'next-image-loader',
      'gapi#gapi',
      'goog#html',
    ]);
    expect(directives['object-src']).toEqual(["'none'"]);
    expect(directives['base-uri']).toEqual(["'self'"]);
    expect(directives['form-action']).toEqual(["'self'"]);
    expect(directives['frame-ancestors']).toEqual(["'self'"]);
  });

  it('sets CORP same-origin globally with cross-origin override on /api/og and noindex on /admin', async () => {
    const config = await loadNextConfig('production');
    const rules = (await config.headers?.()) ?? [];

    const globalRule = rules.find((r) => r.source === '/:path*');
    const ogRule = rules.find((r) => r.source === '/api/og');
    const adminRule = rules.find((r) => r.source === '/admin');
    const adminSubRule = rules.find((r) => r.source === '/admin/:path*');

    expect(headerValue(globalRule, 'Cross-Origin-Resource-Policy')).toBe('same-origin');
    expect(headerValue(globalRule, 'X-Content-Type-Options')).toBe('nosniff');
    expect(headerValue(globalRule, 'X-Frame-Options')).toBe('SAMEORIGIN');
    expect(headerValue(globalRule, 'X-Permitted-Cross-Domain-Policies')).toBe('none');
    expect(headerValue(globalRule, 'Permissions-Policy')).toBe(
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    );
    expect(headerValue(globalRule, 'Permissions-Policy')).not.toContain('interest-cohort');
    expect(headerValue(globalRule, 'Permissions-Policy')).not.toContain('browsing-topics');
    expect(headerValue(ogRule, 'Cross-Origin-Resource-Policy')).toBe('cross-origin');
    expect(headerValue(adminRule, 'X-Robots-Tag')).toBe('noindex, nofollow');
    expect(headerValue(adminSubRule, 'X-Robots-Tag')).toBe('noindex, nofollow');
  });

  it('keeps images.remotePatterns restricted to explicit HTTPS hostnames without wildcards', async () => {
    const config = await loadNextConfig('production');
    const patterns = config.images?.remotePatterns ?? [];
    expect(patterns.length).toBeGreaterThan(0);

    for (const pattern of patterns) {
      expect(pattern.protocol).toBe('https');
      expect(pattern.hostname).not.toContain('*');
      expect(pattern.hostname.length).toBeGreaterThan(0);
    }
  });
});

describe('layout.tsx default Trusted Types policy', () => {
  const policy = loadLayoutDefaultPolicy();

  it('loads synchronous head scripts without dangerouslySetInnerHTML', () => {
    const layoutSource = readFileSync(resolve(process.cwd(), 'src/app/layout.tsx'), 'utf8');
    expect(layoutSource).not.toContain('dangerouslySetInnerHTML');
    expect(layoutSource).toContain('<script src="/init-tt.js" />');
    expect(layoutSource).toContain('src="/init-theme.js"');
    expect(layoutSource).toContain('<script type="application/ld+json">{jsonLdHtml(jsonLd)}</script>');
    expect(layoutSource.indexOf('/init-tt.js')).toBeLessThan(layoutSource.indexOf('/init-theme.js'));
    expect(layoutSource).not.toMatch(/<script[^>]+init-(?:tt|theme)\.js[^>]+(?:async|defer)/);
  });

  it('keeps public/init-theme.js idempotent and reads registry attributes', () => {
    const initThemeCode = readFileSync(resolve(process.cwd(), 'public/init-theme.js'), 'utf8');
    const attrs: Record<string, string> = {
      'data-theme-cookie': 'nara-tema',
      'data-default-theme': 'meja',
      'data-ready-themes': 'meja,malam,kamar-gelap',
      'data-max-age': '31536000',
    };
    const setAttributeCalls: Array<[string, string]> = [];
    const addedClasses: string[] = [];
    const context = vm.createContext({
      window: {} as Record<string, unknown>,
      location: { pathname: '/about', reload: vi.fn() },
      navigator: { language: 'en-US' },
      localStorage: { getItem: () => null, removeItem: vi.fn() },
      sessionStorage: { getItem: () => '1' },
      document: {
        currentScript: { getAttribute: (name: string) => attrs[name] ?? null },
        cookie: 'nara-tema=malam',
        documentElement: {
          setAttribute: (k: string, v: string) => setAttributeCalls.push([k, v]),
          classList: { add: (c: string) => addedClasses.push(c) },
        },
      },
    });

    vm.runInContext(initThemeCode, context);
    vm.runInContext(initThemeCode, context);

    expect(setAttributeCalls).toEqual([
      ['data-theme', 'light'],
      ['data-tema', 'malam'],
    ]);
    expect(addedClasses).toEqual(['pre-hydration-swap', 'intro-seen']);
  });

  it('keeps createHTML strictly fail-closed', () => {
    const radixSelectCss =
      '[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}';
    const radixScrollAreaCss =
      '[data-radix-scroll-area-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-scroll-area-viewport]::-webkit-scrollbar{display:none}';

    expect(policy.createHTML('')).toBe('');
    expect(policy.createHTML('<script></script>')).toBe('<script></script>');
    expect(policy.createHTML(radixSelectCss)).toBe(radixSelectCss);
    expect(policy.createHTML(radixScrollAreaCss)).toBe(radixScrollAreaCss);

    const blocked = [
      '<img src=x onerror=alert(1)>',
      '<div>hello</div>',
      '<script>alert(1)</script>',
      '<script></script> ',
      `${radixSelectCss} `,
      `${radixSelectCss};`,
      `${radixSelectCss}body{display:none}`,
      `${radixSelectCss}</style><script>alert(1)</script>`,
      radixSelectCss.replace('display:none', 'display:block'),
      `${radixScrollAreaCss} `,
      radixScrollAreaCss.replace('scrollbar-width:none', 'scrollbar-width:auto'),
      '[data-radix-other-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-other-viewport]::-webkit-scrollbar{display:none}',
      '__proto__',
      'constructor',
      'toString',
      'hasOwnProperty',
    ];
    for (const value of blocked) {
      expect(() => policy.createHTML(value), value).toThrow(TypeError);
    }

    expect(() =>
      policy.createHTML({ toString: () => radixSelectCss } as unknown as string),
    ).toThrow(TypeError);
  });

  it('always blocks createScript', () => {
    expect(() => policy.createScript('alert(1)')).toThrow(TypeError);
    expect(() => policy.createScript('')).toThrow(TypeError);
  });

  it('allows same-origin, Turnstile, and reCAPTCHA paths while blocking untrusted script URLs', () => {
    const allowed = [
      '/_next/static/chunks/app.js',
      'https://www.naraandratyaga.my.id/sw.js',
      'https://apis.google.com/js/api.js',
      'https://va.vercel-scripts.com/v1/script.js',
      'https://demo.firebaseio.com/script.js',
      'https://content-firebaseappcheck.googleapis.com/v1/script.js',
      'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',
      'https://www.google.com/recaptcha/api.js',
      'https://www.google.com/recaptcha/enterprise.js',
      'https://www.gstatic.com/recaptcha/releases/abc123/recaptcha__en.js',
    ];
    for (const url of allowed) {
      expect(policy.createScriptURL(url), url).toBe(url);
    }

    const blocked = [
      'https://www.google.com/other.js',
      'https://www.google.com/recaptcha-evil.js',
      'https://www.google.com/recaptcha/../other.js',
      'https://www.google.com/recaptcha/%2e%2e/other.js',
      'https://www.google.com/recaptcha/%2fother.js',
      'https://www.gstatic.com/other.js',
      'https://www.gstatic.com/charts/loader.js',
      'https://challenges.cloudflare.com.evil.example/turnstile/v0/api.js',
      'https://evil.challenges.cloudflare.com/turnstile/v0/api.js',
      'http://challenges.cloudflare.com/turnstile/v0/api.js',
      'https://challenges.cloudflare.com:8443/turnstile/v0/api.js',
      'https://evil.example/payload.js',
      '//evil.example/payload.js',
      'javascript:alert(1)',
      'data:text/javascript,alert(1)',
    ];
    for (const url of blocked) {
      expect(() => policy.createScriptURL(url), url).toThrow(TypeError);
    }
  });
});

describe('initFirebaseAppCheck', () => {
  beforeEach(() => {
    initializeAppCheck.mockReturnValue({ app: { name: 'mock' } });
  });

  it('returns null on the server when window is undefined', () => {
    setWindow(undefined);
    setEnv('NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY', 'test-site-key');
    expect(initFirebaseAppCheck({ name: 'ssr' } as FirebaseApp)).toBeNull();
    expect(initializeAppCheck).not.toHaveBeenCalled();
  });

  it('returns null when NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY is unset', () => {
    setWindow({});
    setEnv('NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY', '');
    expect(initFirebaseAppCheck({ name: 'unconfigured' } as FirebaseApp)).toBeNull();
    expect(initializeAppCheck).not.toHaveBeenCalled();
  });

  it('initializes ReCaptchaV3Provider once per app by default', () => {
    setWindow({});
    setEnv('NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY', 'v3-key');
    setEnv('NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER', '');

    const app = { name: 'v3-app' } as FirebaseApp;
    const first = initFirebaseAppCheck(app);
    const second = initFirebaseAppCheck(app);

    expect(first).toBeTruthy();
    expect(second).toBe(first);
    expect(ReCaptchaV3Provider).toHaveBeenCalledWith('v3-key');
    expect(ReCaptchaEnterpriseProvider).not.toHaveBeenCalled();
    expect(initializeAppCheck).toHaveBeenCalledTimes(1);
    expect(initializeAppCheck).toHaveBeenCalledWith(
      app,
      expect.objectContaining({ isTokenAutoRefreshEnabled: true }),
    );
  });

  it('uses ReCaptchaEnterpriseProvider when configured', () => {
    setWindow({});
    setEnv('NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY', 'ent-key');
    setEnv('NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER', 'enterprise');

    initFirebaseAppCheck({ name: 'ent-app' } as FirebaseApp);
    expect(ReCaptchaEnterpriseProvider).toHaveBeenCalledWith('ent-key');
    expect(ReCaptchaV3Provider).not.toHaveBeenCalled();
  });

  it('swallows initialization errors and returns null', () => {
    setWindow({});
    setEnv('NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY', 'broken-key');
    initializeAppCheck.mockImplementationOnce(() => {
      throw new Error('boom');
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(initFirebaseAppCheck({ name: 'broken-app' } as FirebaseApp)).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});

describe('middleware security hardening', () => {
  it('rewrites duplicate-slash and percent-encoded trap paths to the decoy', () => {
    for (const path of ['//.env', '/%2eenv', '//wp-admin/index.php', '/wp-login.php/']) {
      const res = middleware(new NextRequest(`https://www.naraandratyaga.my.id${path}`));
      expect(res.headers.get('x-middleware-rewrite'), path).toContain(TRAP_PATH);
    }
  });

  it('keeps canonical /robots.txt readable while blocking AI training crawlers on /api and /admin', () => {
    const ua = 'GPTBot/1.2 (+https://openai.com/gptbot)';
    const robots = middleware(
      new NextRequest('https://www.naraandratyaga.my.id/robots.txt', { headers: { 'user-agent': ua } }),
    );
    expect(robots.status).toBe(200);

    for (const path of ['/api/contact', '/admin', '//robots.txt']) {
      const res = middleware(
        new NextRequest(`https://www.naraandratyaga.my.id${path}`, { headers: { 'user-agent': ua } }),
      );
      expect(res.status, path).toBe(403);
    }
  });

  it('rejects unexpected HTTP methods on guarded API routes and normalizes double slashes', () => {
    const contactHead = middleware(
      new NextRequest('https://www.naraandratyaga.my.id/api/contact', { method: 'HEAD' }),
    );
    expect(contactHead.status).toBe(405);
    expect(contactHead.headers.get('allow')).toBe('POST');

    const contactDelete = middleware(
      new NextRequest('https://www.naraandratyaga.my.id/api/contact', { method: 'DELETE' }),
    );
    expect(contactDelete.status).toBe(405);
    expect(contactDelete.headers.get('allow')).toBe('POST');

    // Undici's Request constructor forbids TRACE, so pass a minimal request stub to test middleware handling.
    const contactTrace = middleware({
      method: 'TRACE',
      nextUrl: new URL('https://www.naraandratyaga.my.id/api/contact'),
      headers: new Headers(),
    } as unknown as NextRequest);
    expect(contactTrace.status).toBe(405);
    expect(contactTrace.headers.get('allow')).toBe('POST');

    const guestbookPut = middleware(
      new NextRequest('https://www.naraandratyaga.my.id/api/guestbook', { method: 'PUT' }),
    );
    expect(guestbookPut.status).toBe(405);
    expect(guestbookPut.headers.get('allow')).toBe('GET, HEAD, POST, PATCH');

    const doubleSlashPost = middleware(
      new NextRequest('https://www.naraandratyaga.my.id/api//contact', {
        method: 'POST',
        headers: { 'user-agent': 'curl/8.0' },
      }),
    );
    expect(doubleSlashPost.status).toBe(403);
  });
});
