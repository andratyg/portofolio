import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/components/site/ui', () => ({
  useT: () => (id: string) => id,
}));

type Listener = () => void;

class FakeScriptElement {
  src = '';
  async = false;
  defer = false;
  dataset: Record<string, string> = {};
  removed = false;
  private listeners = new Map<string, Set<Listener>>();

  addEventListener(type: string, cb: Listener, _options?: { once?: boolean }) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)?.add(cb);
  }

  removeEventListener(type: string, cb: Listener) {
    this.listeners.get(type)?.delete(cb);
  }

  dispatch(type: string) {
    for (const cb of [...(this.listeners.get(type) ?? [])]) {
      this.listeners.get(type)?.delete(cb);
      cb();
    }
  }

  remove() {
    this.removed = true;
    const idx = appendedScripts.indexOf(this);
    if (idx !== -1) appendedScripts.splice(idx, 1);
  }
}

let appendedScripts: FakeScriptElement[] = [];
let fakeWindow: Record<string, unknown>;
let fakeDocument: {
  querySelector: ReturnType<typeof vi.fn>;
  createElement: ReturnType<typeof vi.fn>;
  head: { appendChild: ReturnType<typeof vi.fn> };
};

function setupDom() {
  appendedScripts = [];
  fakeWindow = {};
  fakeDocument = {
    querySelector: vi.fn((selector: string) => {
      if (selector.startsWith('script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]')) {
        return (
          appendedScripts.find((s) =>
            s.src.startsWith('https://challenges.cloudflare.com/turnstile/v0/api.js')
          ) ?? null
        );
      }
      return null;
    }),
    createElement: vi.fn(() => new FakeScriptElement()),
    head: {
      appendChild: vi.fn((el: FakeScriptElement) => {
        appendedScripts.push(el);
        return el;
      }),
    },
  };
  vi.stubGlobal('window', fakeWindow);
  vi.stubGlobal('document', fakeDocument);
}

beforeEach(() => {
  vi.resetModules();
  setupDom();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('TurnstileField explicit render fix', () => {
  it('never calls api.ready() and contains zero raw innerHTML assignments', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/components/security/TurnstileField.tsx'),
      'utf8'
    );
    expect(source).not.toMatch(/\.ready\s*\(/);
    expect(source).not.toMatch(/innerHTML/);
  });

  it('mountTurnstileWidget calls render() directly and never calls ready()', async () => {
    const { mountTurnstileWidget } = await import('@/components/security/TurnstileField');
    let capturedOptions: Record<string, unknown> | undefined;
    const ready = vi.fn(() => {
      throw new Error(
        '[Cloudflare Turnstile] turnstile.ready() would break if called *before* the Turnstile api.js script is loaded by visitors.'
      );
    });
    const render = vi.fn((_container: HTMLElement, options: Record<string, unknown>) => {
      capturedOptions = options;
      return 'widget-123';
    });
    const onToken = vi.fn();
    const onErrorChange = vi.fn();

    const id = mountTurnstileWidget({
      api: { ready, render },
      container: {} as HTMLElement,
      siteKey: '0x4AAAAAA_test',
      theme: 'dark',
      isCancelled: () => false,
      onToken,
      onErrorChange,
    });

    expect(id).toBe('widget-123');
    expect(ready).not.toHaveBeenCalled();
    expect(render).toHaveBeenCalledTimes(1);
    expect(capturedOptions?.sitekey).toBe('0x4AAAAAA_test');
    expect(capturedOptions?.theme).toBe('dark');
    expect(onErrorChange).toHaveBeenLastCalledWith(false);

    (capturedOptions?.callback as (token: string) => void)('tok-abc');
    expect(onToken).toHaveBeenLastCalledWith('tok-abc');
    expect(onErrorChange).toHaveBeenLastCalledWith(false);

    (capturedOptions?.['expired-callback'] as () => void)();
    expect(onToken).toHaveBeenLastCalledWith('');

    (capturedOptions?.['error-callback'] as () => void)();
    expect(onToken).toHaveBeenLastCalledWith('');
    expect(onErrorChange).toHaveBeenLastCalledWith(true);

    (capturedOptions?.['timeout-callback'] as () => void)();
    expect(onToken).toHaveBeenLastCalledWith('');
  });

  it('preserves error state if error-callback fires synchronously during render() or render throws', async () => {
    const { mountTurnstileWidget } = await import('@/components/security/TurnstileField');
    const onToken = vi.fn();
    const onErrorChange = vi.fn();

    const syncErrId = mountTurnstileWidget({
      api: {
        render: (_container, options) => {
          options['error-callback']?.();
          return 'widget-sync-err';
        },
      },
      container: {} as HTMLElement,
      siteKey: '0x4AAAAAA_test',
      isCancelled: () => false,
      onToken,
      onErrorChange,
    });
    expect(syncErrId).toBe('widget-sync-err');
    expect(onErrorChange).toHaveBeenLastCalledWith(true);
    expect(onToken).toHaveBeenLastCalledWith('');

    onToken.mockClear();
    onErrorChange.mockClear();

    const thrownId = mountTurnstileWidget({
      api: {
        render: () => {
          throw new Error('render boom');
        },
      },
      container: {} as HTMLElement,
      siteKey: '0x4AAAAAA_test',
      isCancelled: () => false,
      onToken,
      onErrorChange,
    });
    expect(thrownId).toBeNull();
    expect(onErrorChange).toHaveBeenLastCalledWith(true);
    expect(onToken).toHaveBeenLastCalledWith('');

    onToken.mockClear();
    onErrorChange.mockClear();

    const emptyId = mountTurnstileWidget({
      api: {
        render: () => '',
      },
      container: {} as HTMLElement,
      siteKey: '0x4AAAAAA_test',
      isCancelled: () => false,
      onToken,
      onErrorChange,
    });
    expect(emptyId).toBeNull();
    expect(onErrorChange).toHaveBeenLastCalledWith(true);
    expect(onToken).toHaveBeenLastCalledWith('');
  });

  it('removes widget and ignores callbacks when cancelled during or after render()', async () => {
    const { mountTurnstileWidget } = await import('@/components/security/TurnstileField');
    let cancelled = false;
    const remove = vi.fn();
    const onToken = vi.fn();
    const onErrorChange = vi.fn();

    const id = mountTurnstileWidget({
      api: {
        render: () => {
          cancelled = true;
          return 'widget-late';
        },
        remove,
      },
      container: {} as HTMLElement,
      siteKey: '0x4AAAAAA_test',
      isCancelled: () => cancelled,
      onToken,
      onErrorChange,
    });

    expect(id).toBeNull();
    expect(remove).toHaveBeenCalledWith('widget-late');
  });

  it('reuses existing window.turnstile.render immediately without injecting another script', async () => {
    const api = { render: vi.fn(() => 'w1'), ready: vi.fn() };
    fakeWindow.turnstile = api;
    const { loadTurnstileScript } = await import('@/components/security/TurnstileField');

    const resolved = await loadTurnstileScript();
    expect(resolved).toBe(api);
    expect(api.ready).not.toHaveBeenCalled();
    expect(fakeDocument.head.appendChild).not.toHaveBeenCalled();
  });

  it('loads via explicit onload callback, deduplicates concurrent calls, and cleans up global hook', async () => {
    const { loadTurnstileScript, TURNSTILE_SCRIPT_SRC } = await import(
      '@/components/security/TurnstileField'
    );

    const p1 = loadTurnstileScript();
    const p2 = loadTurnstileScript();
    expect(p1).toBe(p2);
    expect(appendedScripts).toHaveLength(1);

    const script = appendedScripts[0]!;
    expect(script.src.startsWith(`${TURNSTILE_SCRIPT_SRC}&onload=`)).toBe(true);
    expect(script.async).toBe(true);
    expect(script.defer).toBe(true);

    const cbName = new URL(script.src).searchParams.get('onload');
    expect(cbName).toBeTruthy();
    expect(typeof fakeWindow[cbName!]).toBe('function');

    const api = { render: vi.fn(() => 'w1'), ready: vi.fn() };
    fakeWindow.turnstile = api;
    (fakeWindow[cbName!] as () => void)();

    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1).toBe(api);
    expect(r2).toBe(api);
    expect(api.ready).not.toHaveBeenCalled();
    expect(script.dataset.turnstileState).toBe('loaded');
    expect(fakeWindow[cbName!]).toBeUndefined();
  });

  it('resolves when window.turnstile.render is set synchronously before script load event and keeps onload callable until invoked or timed out', async () => {
    vi.useFakeTimers();
    const { loadTurnstileScript } = await import('@/components/security/TurnstileField');

    const promise = loadTurnstileScript();
    const script = appendedScripts[0]!;
    const cbName = new URL(script.src).searchParams.get('onload')!;
    const api = { render: vi.fn(() => 'w2') };
    fakeWindow.turnstile = api;

    script.dispatch('load');

    await expect(promise).resolves.toBe(api);
    expect(script.dataset.turnstileState).toBe('loaded');
    expect(typeof fakeWindow[cbName]).toBe('function');

    // Cloudflare Turnstile invokes the onload hook immediately or 1s after load;
    // it must remain a function until called, then self-clean.
    (fakeWindow[cbName] as () => void)();
    expect(fakeWindow[cbName]).toBeUndefined();

    // If Turnstile never invokes the hook, the fallback timer cleans it up.
    delete fakeWindow.turnstile;
    const secondPromise = loadTurnstileScript();
    const secondScript = appendedScripts[0]!;
    const secondCbName = new URL(secondScript.src).searchParams.get('onload')!;
    fakeWindow.turnstile = api;
    secondScript.dispatch('load');
    await expect(secondPromise).resolves.toBe(api);
    expect(typeof fakeWindow[secondCbName]).toBe('function');

    await vi.advanceTimersByTimeAsync(5000);
    expect(fakeWindow[secondCbName]).toBeUndefined();
  });

  it('cleans up dead script on error or missing render API and recovers on retry', async () => {
    const { loadTurnstileScript } = await import('@/components/security/TurnstileField');

    // First attempt: network/blocker error removes dead script and clears callback.
    const first = loadTurnstileScript();
    const failedScript = appendedScripts[0]!;
    const firstCb = new URL(failedScript.src).searchParams.get('onload')!;
    failedScript.dispatch('error');

    await expect(first).rejects.toThrow('Failed to load Turnstile script');
    expect(failedScript.removed).toBe(true);
    expect(failedScript.dataset.turnstileState).toBe('error');
    expect(fakeWindow[firstCb]).toBeUndefined();
    expect(appendedScripts).toHaveLength(0);

    // Second attempt: script loads but exposes a stub without render().
    const second = loadTurnstileScript();
    const stubScript = appendedScripts[0]!;
    fakeWindow.turnstile = { ready: vi.fn() };
    stubScript.dispatch('load');

    await expect(second).rejects.toThrow('Turnstile API unavailable after script load');
    expect(stubScript.removed).toBe(true);
    expect(stubScript.dataset.turnstileState).toBe('error');

    // Third attempt: succeeds cleanly with render().
    const third = loadTurnstileScript();
    const okScript = appendedScripts[0]!;
    const okApi = { render: vi.fn(() => 'w3') };
    fakeWindow.turnstile = okApi;
    okScript.dispatch('load');

    await expect(third).resolves.toBe(okApi);
    expect(okScript.removed).toBe(false);
    expect(okScript.dataset.turnstileState).toBe('loaded');
  });

  it('replaces a stale loaded script when window.turnstile is missing and attaches to an in-flight external script', async () => {
    const stale = new FakeScriptElement();
    stale.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    stale.dataset.turnstileState = 'loaded';
    appendedScripts.push(stale);

    const { loadTurnstileScript } = await import('@/components/security/TurnstileField');
    const retryPromise = loadTurnstileScript();

    expect(stale.removed).toBe(true);
    expect(appendedScripts).toHaveLength(1);
    const fresh = appendedScripts[0]!;
    const api = { render: vi.fn(() => 'w4') };
    fakeWindow.turnstile = api;
    fresh.dispatch('load');
    await expect(retryPromise).resolves.toBe(api);

    // Simulate an externally added in-flight script when window.turnstile is cleared.
    delete fakeWindow.turnstile;
    appendedScripts = [];
    const external = new FakeScriptElement();
    external.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    appendedScripts.push(external);

    const extPromise = loadTurnstileScript();
    expect(appendedScripts).toHaveLength(1);
    expect(fakeDocument.createElement).toHaveBeenCalledTimes(1);
    const extApi = { render: vi.fn(() => 'w5') };
    fakeWindow.turnstile = extApi;
    external.dispatch('load');
    await expect(extPromise).resolves.toBe(extApi);
  });
});
