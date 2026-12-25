import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isLookingAround, isMouseClick, makeMouseLook } from '@/themes/kaset/mouse-look';

/** A page that treats the mouse like Chrome: after Escape it turns every request down for 1.25 seconds. */
function makePage() {
  let refuseUntil = 0;
  const page = Object.assign(new EventTarget(), {
    pointerLockElement: null as unknown,
    exitPointerLock() {
      page.pointerLockElement = null;
      page.dispatchEvent(new Event('pointerlockchange'));
    },
  });
  const requests: number[] = [];
  const canvas = Object.assign(new EventTarget(), {
    ownerDocument: page,
    requestPointerLock() {
      requests.push(Date.now());
      const allowed = Date.now() >= refuseUntil;
      queueMicrotask(() => {
        if (allowed) page.pointerLockElement = canvas;
        page.dispatchEvent(new Event(allowed ? 'pointerlockchange' : 'pointerlockerror'));
      });
      return allowed ? Promise.resolve() : Promise.reject(new Error('refused'));
    },
  });
  const changes: boolean[] = [];
  const look = makeMouseLook(canvas as unknown as HTMLCanvasElement, (locked) => changes.push(locked));
  return {
    look,
    page,
    requests,
    changes,
    isLocked: () => page.pointerLockElement === canvas,
    refuseFor: (ms: number) => (refuseUntil = Date.now() + ms),
    pressEscape() {
      refuseUntil = Date.now() + 1250;
      page.exitPointerLock();
    },
    pressKey: (key: string) => page.dispatchEvent(Object.assign(new Event('keydown'), { key })),
    /** Moves the focus to an element, described by the selector that finds it. */
    focus(element: string) {
      const target = { closest: (selector: string) => (selector.includes(element) ? {} : null) };
      page.dispatchEvent(Object.defineProperty(new Event('focusin'), 'target', { value: target }));
    },
    /** Presses and lets go, somewhere on the page. Tells which of the two events still get through. */
    click() {
      const heard = ['pointerdown', 'click'].map((type) => new Event(type, { cancelable: true }));
      heard.forEach((event) => page.dispatchEvent(event));
      return heard.filter((event) => !event.defaultPrevented && !event.cancelBubble).map(({ type }) => type);
    },
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('makeMouseLook', () => {
  it('takes the mouse with one press', async () => {
    const { look, isLocked, changes } = makePage();
    look.take();
    await vi.advanceTimersByTimeAsync(0);
    expect(isLocked()).toBe(true);
    expect(changes).toEqual([true]);
  });

  it('needs no second press right after Escape', async () => {
    const { look, isLocked, pressEscape, requests } = makePage();
    look.take();
    await vi.advanceTimersByTimeAsync(0);
    pressEscape();
    await vi.advanceTimersByTimeAsync(300);
    expect(isLocked()).toBe(false);

    look.take();
    await vi.advanceTimersByTimeAsync(1250);
    expect(isLocked()).toBe(true);

    const asked = requests.length;
    await vi.advanceTimersByTimeAsync(5000);
    expect(requests).toHaveLength(asked);
  });

  it('gives up when the browser keeps refusing', async () => {
    const { look, isLocked, refuseFor, requests } = makePage();
    refuseFor(60_000);
    look.take();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(isLocked()).toBe(false);
    expect(requests.length).toBeLessThan(12);
  });

  it('leaves the cursor alone once the visitor presses something else', async () => {
    const { look, page, isLocked, refuseFor } = makePage();
    refuseFor(1000);
    look.take();
    await vi.advanceTimersByTimeAsync(300);
    page.dispatchEvent(new Event('pointerdown'));
    await vi.advanceTimersByTimeAsync(5000);
    expect(isLocked()).toBe(false);
  });

  it.each(['Escape', 'Tab'])('leaves the cursor alone once the visitor presses %s', async (key) => {
    const { look, isLocked, refuseFor, pressKey } = makePage();
    refuseFor(1000);
    look.take();
    await vi.advanceTimersByTimeAsync(300);
    pressKey(key);
    await vi.advanceTimersByTimeAsync(5000);
    expect(isLocked()).toBe(false);
  });

  it('leaves the cursor alone once the visitor types somewhere', async () => {
    const { look, isLocked, refuseFor, focus } = makePage();
    refuseFor(1000);
    look.take();
    await vi.advanceTimersByTimeAsync(300);
    focus('input');
    await vi.advanceTimersByTimeAsync(5000);
    expect(isLocked()).toBe(false);
  });

  it('gives the cursor to a search or a menu that opens over the scene', async () => {
    const { look, isLocked, focus } = makePage();
    look.take();
    await vi.advanceTimersByTimeAsync(0);
    focus('button');
    expect(isLocked()).toBe(true);
    focus('[role="dialog"]');
    expect(isLocked()).toBe(false);
  });

  it('gives back a mouse that arrives after the visitor sat down', async () => {
    const { look, isLocked, changes } = makePage();
    look.take();
    look.release();
    await vi.advanceTimersByTimeAsync(0);
    expect(isLocked()).toBe(false);
    expect(changes).not.toContain(true);
  });

  it('takes the mouse back after a window that was opened with it', async () => {
    const { look, isLocked } = makePage();
    look.take();
    await vi.advanceTimersByTimeAsync(0);
    look.lend();
    expect(isLocked()).toBe(false);
    look.takeBack();
    await vi.advanceTimersByTimeAsync(0);
    expect(isLocked()).toBe(true);
  });

  it('takes the mouse back after a window that was opened while it was still asking', async () => {
    const { look, isLocked, refuseFor } = makePage();
    refuseFor(1000);
    look.take();
    await vi.advanceTimersByTimeAsync(300);
    look.lend();
    await vi.advanceTimersByTimeAsync(5000);
    expect(isLocked()).toBe(false);
    look.takeBack();
    await vi.advanceTimersByTimeAsync(0);
    expect(isLocked()).toBe(true);
  });

  it('takes the mouse back when it is Escape that closes the window', async () => {
    const { look, page, isLocked, pressKey, focus } = makePage();
    look.take();
    await vi.advanceTimersByTimeAsync(0);
    look.lend();
    focus('[role="dialog"]');
    // The window listens for Escape as well, from the moment it opens
    page.addEventListener('keydown', () => look.takeBack(), true);
    pressKey('Escape');
    await vi.advanceTimersByTimeAsync(0);
    expect(isLocked()).toBe(true);
  });

  it('keeps the second half of a double click away from the window that the first half opened', async () => {
    const { look, click } = makePage();
    look.take();
    await vi.advanceTimersByTimeAsync(0);
    look.lend();
    await vi.advanceTimersByTimeAsync(250);
    expect(click()).toEqual([]);
    await vi.advanceTimersByTimeAsync(300);
    expect(click()).toEqual(['pointerdown', 'click']);
  });

  it('lets a window that was opened with the cursor hear every click', () => {
    const { look, click } = makePage();
    look.lend();
    expect(click()).toEqual(['pointerdown', 'click']);
  });

  it('leaves the cursor free after a window that was opened with the cursor', async () => {
    const { look, isLocked, requests } = makePage();
    look.lend();
    look.takeBack();
    await vi.advanceTimersByTimeAsync(5000);
    expect(isLocked()).toBe(false);
    expect(requests).toHaveLength(0);
  });

  it('forgets a lent mouse when the visitor sits down', async () => {
    const { look, isLocked } = makePage();
    look.take();
    await vi.advanceTimersByTimeAsync(0);
    look.lend();
    look.release();
    look.takeBack();
    await vi.advanceTimersByTimeAsync(5000);
    expect(isLocked()).toBe(false);
  });

  it('stops listening when the scene is gone', async () => {
    const { look, page, isLocked, changes } = makePage();
    look.take();
    await vi.advanceTimersByTimeAsync(0);
    look.dispose();
    expect(isLocked()).toBe(false);
    const heard = changes.length;
    page.dispatchEvent(new Event('pointerlockchange'));
    expect(changes).toHaveLength(heard);
  });
});

describe('isLookingAround', () => {
  it('takes a short press for a click, even when the hand is still moving', () => {
    expect(isLookingAround(150, 120)).toBe(false);
  });

  it('takes a long press for a click when the hand holds still', () => {
    expect(isLookingAround(3, 900)).toBe(false);
  });

  it('knows who holds the button to look around, as before', () => {
    expect(isLookingAround(90, 400)).toBe(true);
  });
});

describe('isMouseClick', () => {
  const click = (detail: number, pointerType?: string) => ({ detail, pointerType }) as unknown as MouseEvent;

  it('knows a mouse from a finger and from the keyboard', () => {
    expect(isMouseClick(click(1, 'mouse'))).toBe(true);
    expect(isMouseClick(click(1, 'touch'))).toBe(false);
    expect(isMouseClick(click(0, ''))).toBe(false);
  });

  it('asks the screen when the browser does not say what was used', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(isMouseClick(click(1))).toBe(true);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    expect(isMouseClick(click(1))).toBe(false);
    vi.unstubAllGlobals();
  });
});
