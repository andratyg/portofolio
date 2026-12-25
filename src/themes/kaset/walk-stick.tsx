"use client";

import React, { useRef, useState } from 'react';
import { Footprints } from 'lucide-react';
import { cn } from '@/lib/utils';

/** How far the knob moves from the middle, in pixels. */
const REACH = 28;

/**
 * Thumb stick for walking on a touch screen; pushing it further walks faster.
 * Screen readers skip it: the "Go to" menu gets to every place without it.
 */
export function WalkStick({ onMove, className }: { onMove: (x: number, y: number) => void; className?: string }) {
  const finger = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const push = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2;
    const dy = event.clientY - box.top - box.height / 2;
    const scale = 1 / Math.max(REACH, Math.hypot(dx, dy));
    const next = { x: dx * scale, y: dy * scale };
    setKnob(next);
    // A thumb resting near the middle should not creep forward
    const resting = Math.hypot(next.x, next.y) < 0.18;
    onMove(resting ? 0 : next.x, resting ? 0 : -next.y);
  };

  const release = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== finger.current) return;
    finger.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      aria-hidden="true"
      onPointerDown={(event) => {
        if (finger.current !== null) return;
        finger.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        push(event);
      }}
      onPointerMove={(event) => {
        if (event.pointerId === finger.current) push(event);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        'h-28 w-28 shrink-0 touch-none select-none place-items-center rounded-full border-2 border-ink bg-wood/75',
        className,
      )}
    >
      <span
        className="grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-sheet text-ink"
        style={{ transform: `translate(${knob.x * REACH}px, ${knob.y * REACH}px)` }}
      >
        <Footprints className="h-6 w-6" />
      </span>
    </div>
  );
}
