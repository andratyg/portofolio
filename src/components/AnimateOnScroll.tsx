"use client";

import React, { useEffect, useRef, useState } from "react";
import { easings } from "@/components/motion/motion-config";

interface AnimateOnScrollProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  fallback?: React.ReactNode;
  minHeight?: string | number;
  yOffset?: number;
  eager?: boolean;
}

/**
 * AnimateOnScroll - Enhanced with Motion Developer & Anime.js Easing
 *
 * Provides a lightweight, GPU-composited entrance animation without
 * breaking document height or mid-scroll `useScroll` measurements when eager=true.
 */
export const AnimateOnScroll = ({
  children,
  delay = 0.04,
  duration = 0.55,
  className,
  fallback = null,
  minHeight = "0px",
  yOffset = 18,
  eager = false,
}: AnimateOnScrollProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(eager);
  const [isVisible, setIsVisible] = useState(eager);
  const [hasFinishedTransition, setHasFinishedTransition] = useState(eager);

  useEffect(() => {
    if (eager) {
      setIsNearViewport(true);
      setIsVisible(true);
      setHasFinishedTransition(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsNearViewport(true);
      setIsVisible(true);
      setHasFinishedTransition(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          requestAnimationFrame(() => {
            setIsVisible(true);
          });
          observer.unobserve(el);
        }
      },
      { threshold: 0.01, rootMargin: "500px 0px 500px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [eager]);

  if (eager) {
    return (
      <div className={className}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={className}
      onTransitionEnd={() => setHasFinishedTransition(true)}
      style={{
        minHeight,
        opacity: isVisible ? 1 : 0,
        transform: isVisible
          ? "translate3d(0, 0, 0)"
          : `translate3d(0, ${yOffset}px, 0)`,
        transition: `opacity ${duration}s ${easings.outExpo} ${delay}s, transform ${duration}s ${easings.outExpo} ${delay}s`,
        willChange: hasFinishedTransition ? "auto" : "opacity, transform",
      }}
    >
      {isNearViewport ? children : fallback}
    </div>
  );
};
