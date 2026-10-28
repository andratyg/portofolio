"use client";

/**
 * CustomCursor — Optimized to yield 100% to native OS hardware cursor.
 * 
 * Bypassing custom cursor simulation and canvas particles delivers:
 * 1. 0ms pointer input latency (hardware accelerated at display refresh rate 60/120/144/240Hz).
 * 2. 0 CPU / GPU overhead from continuous mousemove listeners, RAF loops, and 2D canvas drawing.
 * 3. Eliminates amateur "AI-template / AI-slop" cursor lag and styling.
 */
export const CustomCursor = () => {
  return null;
};
