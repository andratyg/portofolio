"use client";

import React, { useRef, useEffect } from "react";
import { animate, stagger } from "animejs";
import { cn } from "@/lib/utils";

interface AnimeStaggerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  itemSelector?: string; // CSS selector for staggered children (default: "> *")
  staggerDelay?: number; // Delay between children in ms (default: 50)
  duration?: number; // Duration of animation per child in ms (default: 600)
  translateY?: number; // Vertical translation in px (default: 20)
  className?: string;
}

/**
 * AnimeStagger — Powered by Anime.js v4
 * Reference: https://animejs.com/
 *
 * Staggers children into view with Anime.js's ultra-lightweight engine.
 * Bypasses React re-renders by animating DOM elements directly via WAAPI.
 */
export const AnimeStagger: React.FC<AnimeStaggerProps> = ({
  children,
  itemSelector = "> *",
  staggerDelay = 60,
  duration = 650,
  translateY = 20,
  className,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // A bare child combinator ("> *") is not a valid selector on its own; anchor it to :scope.
    const selector = itemSelector.trim().startsWith(">") ? `:scope ${itemSelector}` : itemSelector;
    const items = container.querySelectorAll(selector);
    if (items.length === 0) return;

    // Respect reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((item) => {
        (item as HTMLElement).style.opacity = "1";
        (item as HTMLElement).style.transform = "none";
      });
      return;
    }

    // Set initial state without layout shift
    items.forEach((item) => {
      (item as HTMLElement).style.opacity = "0";
      (item as HTMLElement).style.transform = `translate3d(0, ${translateY}px, 0)`;
      (item as HTMLElement).style.willChange = "opacity, transform";
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !animatedRef.current) {
          animatedRef.current = true;
          observer.disconnect();

          animate(Array.from(items), {
            opacity: [0, 1],
            translateY: [`${translateY}px`, "0px"],
            duration: duration,
            delay: stagger(staggerDelay),
            ease: "outExpo",
            onComplete: () => {
              // Free GPU memory
              items.forEach((item) => {
                (item as HTMLElement).style.willChange = "auto";
              });
            },
          });
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, [itemSelector, staggerDelay, duration, translateY]);

  return (
    <div ref={containerRef} className={cn(className)} {...props}>
      {children}
    </div>
  );
};
