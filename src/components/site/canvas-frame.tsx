"use client";

import React, { useRef } from 'react';
import { m as motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/**
 * Each home section is a separate frame on the darker canvas, with a strip of
 * canvas and an ink edge between frames. While it scrolls up into view it starts
 * zoomed out and grows to full size by the time its top reaches the upper fifth
 * of the screen, like zooming into the next frame in Figma.
 */
export function CanvasFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.2'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);

  // The same element either way, so the tree matches between server and client.
  return (
    <motion.div
      ref={ref}
      style={reduce ? undefined : { scale, transformOrigin: '50% 0%' }}
      className="relative mx-2 mt-8 sm:mx-4 sm:mt-12 lg:mx-8"
    >
      {children}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 border-2 border-ink" />
    </motion.div>
  );
}
