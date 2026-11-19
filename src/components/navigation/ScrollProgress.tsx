"use client";

import React from "react";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { cn } from "@/lib/utils";

export interface ScrollProgressProps {
  target?: "window" | string;
  position?: "top" | "bottom";
  height?: number;
  color?: string;
  showPercentage?: boolean;
  className?: string;
}

export function ScrollProgress({
  position = "top",
  height = 3,
  color,
  showPercentage = false,
  className,
}: ScrollProgressProps) {
  const { scrollProgress } = useScrollProgress();

  return (
    <div
      role="progressbar"
      aria-label="Reading progress"
      aria-valuenow={Math.round(scrollProgress)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "fixed left-0 right-0 z-50 pointer-events-none transition-opacity",
        position === "top" ? "top-0" : "bottom-0",
        className
      )}
    >
      <div
        className="w-full h-full bg-primary origin-left will-change-transform"
        style={{
          transform: `scaleX(${scrollProgress / 100})`,
          height: `${height}px`,
          backgroundColor: color,
        }}
      />
      {showPercentage && (
        <span className="absolute right-2 top-2 rounded bg-background/80 px-1.5 py-0.5 text-[10px] font-mono tabular-nums text-foreground border border-border/40 backdrop-blur-sm">
          {Math.round(scrollProgress)}%
        </span>
      )}
    </div>
  );
}

export default ScrollProgress;
