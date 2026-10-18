"use client"

import { useState, useEffect, useRef } from 'react';

interface UseTypewriterOptions {
  words: string[];
  typeSpeed?: number;
  deleteSpeed?: number;
  delayBetweenWords?: number;
}

/**
 * SSR-safe, resilient typewriter:
 * - Renders the first full word during SSR (LCP-friendly, no CLS)
 * - Immune to parent re-renders (does not reset timer when parent updates clock every second)
 * - Transitions smoothly when language or words list changes
 */
export function useTypewriter({
  words,
  typeSpeed = 80,
  deleteSpeed = 50,
  delayBetweenWords = 2000,
}: UseTypewriterOptions) {
  const safeWords = words && words.length > 0 ? words : ['Developer'];
  const [displayText, setDisplayText] = useState(safeWords[0] || '');
  const [hydrated, setHydrated] = useState(false);

  const wordsRef = useRef(safeWords);
  wordsRef.current = safeWords;

  const configRef = useRef({ typeSpeed, deleteSpeed, delayBetweenWords });
  configRef.current = { typeSpeed, deleteSpeed, delayBetweenWords };

  const wordsKey = safeWords.join('|');
  const prevWordsKeyRef = useRef(wordsKey);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let isCancelled = false;

    let wordIndex = 0;
    let isDeleting = false;
    let charIndex = (wordsRef.current[0] || '').length;

    // Handle language / words change
    if (prevWordsKeyRef.current !== wordsKey) {
      prevWordsKeyRef.current = wordsKey;
      wordIndex = 0;
      charIndex = 0;
      isDeleting = false;
      setDisplayText('');
    }

    const tick = () => {
      if (isCancelled) return;

      const currentWords = wordsRef.current;
      if (currentWords.length === 0) return;

      const currentWord = currentWords[wordIndex % currentWords.length] || '';
      const { typeSpeed: tSpeed, deleteSpeed: dSpeed, delayBetweenWords: pause } = configRef.current;

      if (!isDeleting) {
        if (charIndex < currentWord.length) {
          charIndex++;
          setDisplayText(currentWord.substring(0, charIndex));
          timeoutId = setTimeout(tick, tSpeed);
        } else {
          isDeleting = true;
          timeoutId = setTimeout(tick, pause);
        }
      } else {
        if (charIndex > 0) {
          charIndex--;
          setDisplayText(currentWord.substring(0, charIndex));
          timeoutId = setTimeout(tick, dSpeed);
        } else {
          isDeleting = false;
          wordIndex = (wordIndex + 1) % currentWords.length;
          timeoutId = setTimeout(tick, tSpeed + 50);
        }
      }
    };

    // After hydration or wordsKey change, wait before starting to delete
    timeoutId = setTimeout(() => {
      isDeleting = true;
      tick();
    }, configRef.current.delayBetweenWords);

    return () => {
      isCancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [hydrated, wordsKey]);

  return { displayText };
}
