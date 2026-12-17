import { describe, expect, it } from 'vitest';
import { isTrapPath, linesToWin, renderBoard, TRAP_PATH } from '@/lib/bot-trap';
import { isBlockedApiWrite, type ApiWriteRequest } from '@/lib/api-guard';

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
