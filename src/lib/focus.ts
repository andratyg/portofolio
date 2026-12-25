/**
 * Gives the focus back to the button that opened something. When that button is gone, or never had
 * the focus (Safari does not focus a button on click), the open section gets it. Without this the
 * keyboard starts over at the top of the page.
 */
export function focusAgain(button: Element | null) {
  const target = button?.isConnected && button !== document.body ? button : document.querySelector('[role="tabpanel"]');
  if (target instanceof HTMLElement) target.focus({ preventScroll: true });
}
