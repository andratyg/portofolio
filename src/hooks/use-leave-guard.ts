"use client"

import { useEffect, useReducer, useRef } from 'react';

/**
 * While `active`, the browser's Back button runs `onBack` and the page stays. One extra history
 * entry stands in its way. Whether it is there is kept in a ref: Next writes over the state of
 * history entries, so a mark in there would get lost.
 */
export function useBackStop(active: boolean, onBack: () => void) {
  const isThere = useRef(false);
  const latest = useRef({ active, onBack });
  const [, checkAgain] = useReducer((count: number) => count + 1, 0);

  // No dependencies on purpose: Back uses the entry up, and it has to return while it is needed.
  useEffect(() => {
    latest.current = { active, onBack };
    if (!active || isThere.current) return;
    isThere.current = true;
    window.history.pushState(null, '');
  });

  useEffect(() => {
    // Both entries are the same page, so there is no old scroll position to go back to.
    const { scrollRestoration } = window.history;
    window.history.scrollRestoration = 'manual';
    const onPopState = () => {
      if (!isThere.current) return;
      isThere.current = false;
      if (!latest.current.active) return window.history.back();
      latest.current.onBack();
      checkAgain();
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.history.scrollRestoration = scrollRestoration;
    };
  }, []);

  return isThere;
}

/** Lets the browser ask before a reload or a closed tab throws typed text away. */
export function useUnloadWarning(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);
}
