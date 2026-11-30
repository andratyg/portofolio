"use client";

import React, { useRef } from 'react';
import { m as motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/**
 * Each home section is a frame on the canvas. While it scrolls up into view it
 * starts zoomed out (smaller, outlined in ink on the darker canvas) and grows
 * to full size by the time its top reaches the upper fifth of the screen, like
 * zooming into the next frame in Figma.
 */
export function CanvasFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.2'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const outline = useTransform(scrollYProgress, [0.6, 1], [1, 0]);

  // The same element either way, so the tree matches between server and client.
  return (
    <motion.div ref={ref} style={reduce ? undefined : { scale, transformOrigin: '50% 0%' }} className="relative">
      {children}
      {/* The frame's edge, visible only while zoomed out. */}
      {!reduce && (
        <motion.span aria-hidden="true" style={{ opacity: outline }} className="pointer-events-none absolute inset-0 border-2 border-ink" />
      )}
    </motion.div>
  );
}
