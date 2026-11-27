"use client";

import React, { useRef, useEffect } from "react";
import { animate } from "animejs";

interface AnimeCounterProps {
  value: number;
  duration?: number; // In ms
  prefix?: string;
  suffix?: string;
  className?: string;
}

/**
 * AnimeCounter — Powered by Anime.js v4
 * Reference: https://animejs.com/
 *
 * Direct DOM-mutating count-up animation running via Anime.js WAAPI / requestAnimationFrame.
 * Completely eliminates React state updates during the count-up, preserving 60-120fps
 * smoothness with zero component re-rendering.
 */
export const AnimeCounter: React.FC<AnimeCounterProps> = ({
  value,
  duration = 1600,
  prefix = "",
  suffix = "",
  className,
}) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    // Respect prefers-reduced-motion: render target immediately
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = `${prefix}${value}${suffix}`;
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !animatedRef.current) {
          animatedRef.current = true;
          observer.disconnect();

          const counterObj = { current: 0 };
          animate(counterObj, {
            current: value,
            duration: duration,
            ease: "outExpo",
            onUpdate: () => {
              if (el) {
                el.textContent = `${prefix}${Math.floor(counterObj.current)}${suffix}`;
              }
            },
            onComplete: () => {
              if (el) {
                el.textContent = `${prefix}${value}${suffix}`;
              }
            },
          });
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [value, duration, prefix, suffix]);

  return (
    <span ref={spanRef} className={className}>
      {prefix}0{suffix}
    </span>
  );
};
