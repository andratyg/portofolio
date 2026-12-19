import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { isTrapPath, linesToWin, renderBoard, TRAP_PATH } from '@/lib/bot-trap';
import { apiWriteBlockStatus, isBlockedApiWrite, MAX_BODY_BYTES, type ApiWriteRequest } from '@/lib/api-guard';
import { isTrainingCrawler } from '@/lib/crawler-block';
import { clientIp, createRateLimiter } from '@/lib/rate-limit';
import { extractClickMetadata } from '@/lib/server-shortlinks';

describe('isTrapPath', () => {
  it('catches paths scanners probe', () => {
    for (const p of ['/.env', '/.ENV', '/.git/config', '/wp-login.php', '/wp-admin/', '/phpmyadmin/index.php', TRAP_PATH, `${TRAP_PATH}/x`]) {
      expect(isTrapPath(p)).toBe(true);
    }
  });

  it('leaves real pages and files alone', () => {
    for (const p of ['/', '/blog', '/admin', '/admin/login', '/projects/abc', '/robots.txt', '/sitemap.xml', '/llms.txt', '/manifest.json', '/environment', '/wp']) {
      expect(isTrapPath(p)).toBe(false);
    }
  });
});

describe('decoy game', () => {
  it('needs more lines after every move, so it cannot be won', () => {
    expect(linesToWin(1)).toBeGreaterThan(linesToWin(0));
    expect(linesToWin(500)).toBeGreaterThan(linesToWin(499));
  });

  it('draws a board that never has a full floor row', () => {
    for (let n = 0; n < 30; n++) {
      const floor = renderBoard(n).split('\n').at(-1)!;
      expect(floor).toContain('.');
    }
  });
});

const browser: ApiWriteRequest = {
  method: 'POST',
  pathname: '/api/contact',
  host: 'www.naraandratyaga.my.id',
  origin: 'https://www.naraandratyaga.my.id',
  secFetchSite: 'same-origin',
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140',
  contentType: 'application/json',
  contentLength: '120',
};

describe('isBlockedApiWrite', () => {
  it('lets the site forms through', () => {
    expect(isBlockedApiWrite(browser)).toBe(false);
    expect(isBlockedApiWrite({ ...browser, pathname: '/api/guestbook', method: 'PATCH' })).toBe(false);
    expect(isBlockedApiWrite({ ...browser, host: 'localhost:9002', origin: 'http://localhost:9002' })).toBe(false);
    expect(isBlockedApiWrite({ ...browser, secFetchSite: null })).toBe(false);
  });

  it('blocks scripts and other sites', () => {
    expect(isBlockedApiWrite({ ...browser, userAgent: 'curl/8.4' })).toBe(true);
    expect(isBlockedApiWrite({ ...browser, userAgent: null })).toBe(true);
    expect(isBlockedApiWrite({ ...browser, origin: null })).toBe(true);
    expect(isBlockedApiWrite({ ...browser, origin: 'https://evil.example' })).toBe(true);
    expect(isBlockedApiWrite({ ...browser, secFetchSite: 'cross-site' })).toBe(true);
    expect(isBlockedApiWrite({ ...browser, origin: 'not a url' })).toBe(true);
  });

  it('does not touch reads or other routes', () => {
    expect(isBlockedApiWrite({ ...browser, method: 'GET', origin: null, userAgent: null })).toBe(false);
    expect(isBlockedApiWrite({ ...browser, pathname: '/api/public-data', origin: null })).toBe(false);
  });
});

describe('form body checks', () => {
  it('accepts the JSON the forms send', () => {
    expect(apiWriteBlockStatus({ ...browser, contentType: 'application/json; charset=utf-8' })).toBeNull();
  });

  it('refuses other content types and large or unknown sizes', () => {
    expect(apiWriteBlockStatus({ ...browser, contentType: 'text/plain' })).toBe(415);
    expect(apiWriteBlockStatus({ ...browser, contentType: null })).toBe(415);
    expect(apiWriteBlockStatus({ ...browser, contentLength: String(MAX_BODY_BYTES + 1) })).toBe(413);
    expect(apiWriteBlockStatus({ ...browser, contentLength: null })).toBe(413);
    expect(apiWriteBlockStatus({ ...browser, contentLength: 'abc' })).toBe(413);
  });

  it('checks the origin before the body', () => {
    expect(apiWriteBlockStatus({ ...browser, origin: 'https://evil.example', contentType: null })).toBe(403);
  });
});

describe('isTrainingCrawler', () => {
  it('matches AI training crawlers', () => {
    for (const ua of [
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
      'CCBot/2.0 (https://commoncrawl.org/faq/)',
      'Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)',
      'meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)',
    ]) {
      expect(isTrainingCrawler(ua)).toBe(true);
    }
  });

  it('leaves search engines, AI search crawlers and browsers alone', () => {
    for (const ua of [
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-SearchBot/1.0; +Claude-SearchBot@anthropic.com)',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +Claude-User@anthropic.com)',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36',
      null,
    ]) {
      expect(isTrainingCrawler(ua)).toBe(false);
    }
  });
});

describe('rate limiting', () => {
  it('enforces the window limit and bounds tracked keys', () => {
    const limiter = createRateLimiter({ windowMs: 1000, maxRequests: 2, maxKeys: 3 });
    expect(limiter.allow('a', 100)).toBe(true);
    expect(limiter.allow('a', 200)).toBe(true);
    expect(limiter.allow('a', 300)).toBe(false);
    expect(limiter.allow('a', 1200)).toBe(true);

    limiter.allow('b', 1200);
    limiter.allow('c', 1200);
    limiter.allow('d', 1200);
    expect(limiter.size()).toBeLessThanOrEqual(3);
  });

  it('prefers x-real-ip over x-forwarded-for', () => {
    const headers = new Headers({
      'x-real-ip': '203.0.113.9',
      'x-vercel-forwarded-for': '198.51.100.2',
      'x-forwarded-for': '192.0.2.1, 198.51.100.2',
    });
    expect(clientIp(headers)).toBe('203.0.113.9');
    expect(clientIp(new Headers({ 'x-forwarded-for': '192.0.2.1, 198.51.100.2' }))).toBe('192.0.2.1');
    expect(clientIp(new Headers())).toBe('anonymous');
  });
});

describe('shortlink metadata bounds', () => {
  it('truncates oversized location and referer headers to match Firestore rules', () => {
    const meta = extractClickMetadata(
      new Headers({
        'x-vercel-ip-country': 'A'.repeat(200),
        'x-vercel-ip-city': 'B'.repeat(250),
        referer: 'https://example.com/' + 'c'.repeat(700),
        'user-agent': 'Mozilla/5.0 ' + 'd'.repeat(500),
      }),
    );
    expect(meta.country.length).toBeLessThanOrEqual(80);
    expect(meta.city.length).toBeLessThanOrEqual(120);
    expect(meta.referer.length).toBeLessThanOrEqual(500);
    expect(meta.userAgent.length).toBeLessThanOrEqual(300);
  });
});

describe('Trusted Types default policy', () => {
  it('allows Radix Select/ScrollArea inline viewport CSS while blocking arbitrary HTML', () => {
    const layoutSource = readFileSync(resolve(process.cwd(), 'src/app/layout.tsx'), 'utf8');
    const match = layoutSource.match(/__html:\s*`([^`]*trustedTypes\.createPolicy\('default'[^`]*)`/);
    expect(match).not.toBeNull();

    let capturedPolicy: {
      createHTML: (s: string) => string;
      createScript: (s: string) => string;
      createScriptURL: (s: string) => string;
    } | null = null;

    const fakeWindow = {
      location: { origin: 'https://www.naraandratyaga.my.id' },
      trustedTypes: {
        createPolicy(_name: string, policy: typeof capturedPolicy) {
          capturedPolicy = policy;
        },
      },
    };

    const fn = new Function('window', 'location', match![1]);
    fn(fakeWindow, fakeWindow.location);

    expect(capturedPolicy).not.toBeNull();
    expect(capturedPolicy!.createHTML('')).toBe('');
    expect(capturedPolicy!.createHTML('<script></script>')).toBe('<script></script>');
    expect(
      capturedPolicy!.createHTML(
        '[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}',
      ),
    ).toContain('[data-radix-select-viewport]');
    expect(
      capturedPolicy!.createHTML(
        '[data-radix-scroll-area-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-scroll-area-viewport]::-webkit-scrollbar{display:none}',
      ),
    ).toContain('[data-radix-scroll-area-viewport]');
    expect(() => capturedPolicy!.createHTML('<img src=x onerror=alert(1)>')).toThrow();
    expect(() => capturedPolicy!.createScript('alert(1)')).toThrow();
  });
});
