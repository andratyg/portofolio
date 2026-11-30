"use client";

import React, { useEffect, useRef, useState } from 'react';
import { MousePointer2, PenLine } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

type Point = [number, number];
type Stroke = { id: number; d: string };

/** Smooth a list of points into a path, curving through the midpoints. */
function toPath(points: Point[]) {
  if (points.length === 1) {
    const [x, y] = points[0];
    return `M${x} ${y} l0.01 0`;
  }
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const [lx, ly] = points[points.length - 1];
  return `${d} L${lx} ${ly}`;
}

/**
 * Figma-style toolbar on the hero canvas with a pen. Visitors can scribble on
 * the blue canvas; each stroke fades away a few seconds after it is drawn.
 * Escape or the pointer tool returns to normal clicking.
 */
export function Doodle() {
  const t = useT();
  const { play } = useAudioFX();
  const [tool, setTool] = useState<'select' | 'pen'>('select');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [draft, setDraft] = useState<string | null>(null);
  const points = useRef<Point[]>([]);
  const frame = useRef(0);
  const nextId = useRef(0);
  const svgRef = useRef<SVGSVGElement>(null);
  const drawing = tool === 'pen';

  const choose = (next: 'select' | 'pen') => {
    play('click');
    setTool(next);
    if (next === 'select') setStrokes([]);
  };

  useEffect(() => {
    if (!drawing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTool('select');
        setStrokes([]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawing]);

  const local = (e: React.PointerEvent): Point => {
    const box = svgRef.current?.getBoundingClientRect();
    return [Math.round(e.clientX - (box?.left ?? 0)), Math.round(e.clientY - (box?.top ?? 0))];
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawing) return;
    try {
      // Keep receiving moves even if the stroke leaves the canvas.
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Pointer already released; the stroke still works inside the canvas.
    }
    points.current = [local(e)];
    setDraft(toPath(points.current));
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!points.current.length) return;
    points.current.push(local(e));
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => setDraft(toPath(points.current)));
  };

  const onPointerUp = () => {
    if (!points.current.length) return;
    cancelAnimationFrame(frame.current);
    const d = toPath(points.current);
    points.current = [];
    setDraft(null);
    setStrokes((list) => [...list, { id: nextId.current++, d }]);
  };

  return (
    <>
      <svg
        ref={svgRef}
        aria-hidden="true"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn('absolute inset-0 z-[7] h-full w-full', drawing ? 'cursor-crosshair touch-none' : 'pointer-events-none')}
      >
        <g fill="none" stroke="rgb(var(--pop))" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          {strokes.map((stroke) => (
            <path
              key={stroke.id}
              d={stroke.d}
              className="doodle-fade"
              onAnimationEnd={() => setStrokes((list) => list.filter((s) => s.id !== stroke.id))}
            />
          ))}
          {draft && <path d={draft} />}
        </g>
      </svg>

      <div
        role="toolbar"
        aria-label={t('Alat kanvas', 'Canvas tools')}
        className="absolute bottom-5 left-1/2 z-[8] hidden -translate-x-1/2 items-center gap-1 rounded-xl border-2 border-ink bg-ink p-1 shadow-ink md:flex"
      >
        <button
          type="button"
          onClick={() => choose('select')}
          aria-pressed={!drawing}
          aria-label={t('Alat pilih', 'Select tool')}
          className={cn('flex h-11 w-11 items-center justify-center rounded-lg', !drawing ? 'bg-brand text-white' : 'text-brand-soft hover:bg-white/10')}
        >
          <MousePointer2 className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => choose('pen')}
          aria-pressed={drawing}
          aria-label={t('Pena: coret kanvas', 'Pen: draw on the canvas')}
          className={cn('flex h-11 w-11 items-center justify-center rounded-lg', drawing ? 'bg-pop text-ink' : 'text-brand-soft hover:bg-white/10')}
        >
          <PenLine className="h-5 w-5" aria-hidden="true" />
        </button>
        <span role="status" className="px-2 font-code text-xs text-brand-soft">
          {drawing ? t('coret bebas · Esc selesai', 'draw anywhere · Esc to stop') : t('coba penanya', 'try the pen')}
        </span>
      </div>
    </>
  );
}
