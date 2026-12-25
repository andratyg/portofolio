/** Hands the mouse to the 3D scene, so that moving it turns the view without holding a button. */

const ASK_AGAIN_AFTER = 200;
const KEEP_ASKING_FOR = 1800;
const DOUBLE_CLICK = 500;

/** Someone is typing in one of these, or picking something above the scene. */
export const ABOVE_SCENE = 'input, textarea, select, [role="menu"], [role="dialog"]';

export interface MouseLook {
  /** Call this from a click or a press: the browser wants one before it gives the mouse away. */
  take: () => void;
  release: () => void;
  /** Gives the cursor to a window over the scene... */
  lend: () => void;
  /** ...and, if the window was opened without a cursor, takes the mouse again afterwards. */
  takeBack: () => void;
  dispose: () => void;
}

export function makeMouseLook(canvas: HTMLCanvasElement, onChange: (locked: boolean) => void): MouseLook {
  const page = canvas.ownerDocument;
  let askUntil = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lent = false;
  let quietUntil = 0;
  let isQuietPress = false;

  const isLocked = () => page.pointerLockElement === canvas;

  const ask = () => {
    if (isLocked()) return;
    try {
      // Not every browser answers with a promise; the events below come from all of them
      const answer = canvas.requestPointerLock?.() as Promise<void> | undefined;
      answer?.catch?.(() => {});
    } catch {
      // Holding a button and dragging still turns the view
    }
  };

  const stopAsking = () => {
    clearTimeout(timer);
    askUntil = 0;
  };

  const take = () => {
    stopAsking();
    askUntil = Date.now() + KEEP_ASKING_FOR;
    ask();
  };

  const letGo = () => {
    stopAsking();
    if (isLocked()) page.exitPointerLock();
  };

  // Chrome refuses for more than a second after Escape. The visitor would only see clicks that do nothing.
  const onRefused = () => {
    clearTimeout(timer);
    if (Date.now() < askUntil) timer = setTimeout(ask, ASK_AGAIN_AFTER);
  };

  const onLockChange = () => {
    const isWanted = askUntil > 0;
    stopAsking();
    // The browser answers a little later. By then the visitor may have sat down again.
    if (isLocked() && !isWanted) page.exitPointerLock();
    else onChange(isLocked());
  };

  const swallow = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const onPress = (event: Event) => {
    isQuietPress = Date.now() < quietUntil;
    if (isQuietPress) swallow(event);
    else if (event.target !== canvas) stopAsking();
  };

  const onClick = (event: Event) => {
    if (isQuietPress) swallow(event);
    isQuietPress = false;
  };

  // Listens before any window does: the Escape that closes one must not stop the scene from taking the mouse back
  const onKey = ({ key }: KeyboardEvent) => {
    if (key === 'Escape' || key === 'Tab') stopAsking();
  };

  // The search and the terminal open with a key, so nobody would have a cursor to use them with
  const onFocus = (event: Event) => {
    if ((event.target as Element).closest?.(ABOVE_SCENE)) letGo();
  };

  page.addEventListener('pointerlockchange', onLockChange);
  page.addEventListener('pointerlockerror', onRefused);
  page.addEventListener('pointerdown', onPress, true);
  page.addEventListener('click', onClick, true);
  page.addEventListener('keydown', onKey, true);
  page.addEventListener('focusin', onFocus);

  return {
    take,
    release: () => {
      letGo();
      lent = false;
    },
    lend: () => {
      lent = isLocked() || Date.now() < askUntil;
      letGo();
      // The second half of a double click would press whatever the window puts under the returning cursor
      if (lent) quietUntil = Date.now() + DOUBLE_CLICK;
    },
    takeBack: () => {
      quietUntil = 0;
      if (lent) take();
      lent = false;
    },
    dispose: () => {
      page.removeEventListener('pointerlockchange', onLockChange);
      page.removeEventListener('pointerlockerror', onRefused);
      page.removeEventListener('pointerdown', onPress, true);
      page.removeEventListener('click', onClick, true);
      page.removeEventListener('keydown', onKey, true);
      page.removeEventListener('focusin', onFocus);
      letGo();
    },
  };
}

/**
 * Tells holding the button to look around from a click. A hand that is turning the view already
 * keeps moving while it clicks, so moving alone does not say much.
 */
export function isLookingAround(moved: number, heldFor: number): boolean {
  return heldFor > 250 && moved > 12;
}

/** Fingers and the keyboard click too, but they have no cursor to give away. */
export function isMouseClick(event: MouseEvent): boolean {
  if (event.detail === 0) return false;
  const { pointerType } = event as PointerEvent;
  return pointerType ? pointerType === 'mouse' : matchMedia('(hover: hover) and (pointer: fine)').matches;
}
