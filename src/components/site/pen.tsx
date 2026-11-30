"use client";

import React, { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { m as motion, type MotionValue } from 'framer-motion';
import { Keyboard, MousePointer2, PenLine, X } from 'lucide-react';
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

/** Typing in a field, or inside a dialog, must never trigger a canvas shortcut. */
function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable ||
    Boolean(target.closest('[role="dialog"]'))
  );
}

/** Keys that work on this page, listed like Figma's shortcut panel. */
function ShortcutSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useT();
  const rows: [string[], string][] = [
    [['P'], t('Pena: coret kanvas di atas', 'Pen: draw on the canvas up top')],
    [['V'], t('Kembali ke alat pilih', 'Back to the select tool')],
    [['Esc'], t('Berhenti mencoret', 'Stop drawing')],
    [['M'], t('Suara klik nyala atau mati', 'Click sounds on or off')],
    [['Ctrl', 'K'], t('Cari halaman dan proyek', 'Search pages and projects')],
    [['`'], t('Buka terminal', 'Open the terminal')],
    [['?'], t('Daftar ini', 'This list')],
  ];

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-ink/60" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[91] w-[min(92vw,26rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border-2 border-ink bg-sheet text-ink shadow-ink">
          <div className="flex items-center justify-between border-b-2 border-ink bg-ink py-1 pl-4 pr-1 text-white">
            <Dialog.Title className="font-code text-sm">{t('Shortcut · nara.fig', 'Shortcuts · nara.fig')}</Dialog.Title>
            <Dialog.Close
              aria-label={t('Tutup', 'Close')}
              className="flex h-11 w-11 items-center justify-center rounded-md text-brand-soft hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            {t('Tombol keyboard yang bisa dipakai di halaman ini.', 'Keyboard keys you can use on this page.')}
          </Dialog.Description>
          <dl className="divide-y divide-line">
            {rows.map(([keys, label]) => (
              <div key={keys.join('+')} className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="flex shrink-0 gap-1">
                  {keys.map((key) => (
                    <kbd key={key} className="keycap min-w-[2.25rem] bg-white px-2 py-1 text-center font-code text-xs font-bold">
                      {key}
                    </kbd>
                  ))}
                </dt>
                <dd className="text-right text-sm">{label}</dd>
              </div>
            ))}
          </dl>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/**
 * Figma-style toolbar on the hero canvas with a pen. Visitors can scribble on
 * the blue canvas; each stroke fades away a few seconds after it is drawn.
 * Escape, V or the pointer tool returns to normal clicking; P picks the pen
 * from anywhere on the page, and ? lists every shortcut. `zoom` is the hero
 * frame's current zoom, shown in the toolbar as Figma does.
 */
export function Doodle({ zoom }: { zoom?: MotionValue<string> }) {
  const t = useT();
  const { play } = useAudioFX();
  const [tool, setTool] = useState<'select' | 'pen'>('select');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [draft, setDraft] = useState<string | null>(null);
  const points = useRef<Point[]>([]);
  const frame = useRef(0);
  const nextId = useRef(0);
  const svgRef = useRef<SVGSVGElement>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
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

  // One-letter tool shortcuts, as in Figma.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || isTyping(e.target)) return;
      if (e.key === '?') {
        e.preventDefault();
        setSheetOpen(true);
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'p') {
        play('click');
        setTool('pen');
        // The pen only draws on the hero canvas, so bring it back into view.
        const box = svgRef.current?.getBoundingClientRect();
        if (box && box.bottom < 120) window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (key === 'v') {
        play('click');
        setTool('select');
        setStrokes([]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [play]);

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
          aria-label={t('Alat pilih (V)', 'Select tool (V)')}
          className={cn('flex h-11 w-11 items-center justify-center rounded-lg', !drawing ? 'bg-brand text-white' : 'text-brand-soft hover:bg-white/10')}
        >
          <MousePointer2 className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => choose('pen')}
          aria-pressed={drawing}
          aria-label={t('Pena: coret kanvas (P)', 'Pen: draw on the canvas (P)')}
          className={cn('flex h-11 w-11 items-center justify-center rounded-lg', drawing ? 'bg-pop text-ink' : 'text-brand-soft hover:bg-white/10')}
        >
          <PenLine className="h-5 w-5" aria-hidden="true" />
        </button>
        <span role="status" className="px-2 font-code text-xs text-brand-soft">
          {drawing ? t('coret bebas · Esc selesai', 'draw anywhere · Esc to stop') : t('coba penanya · P', 'try the pen · P')}
        </span>
        {zoom && (
          <span title={t('Zoom kanvas', 'Canvas zoom')} className="border-l border-white/20 px-2 font-code text-xs tabular-nums text-white">
            <motion.span>{zoom}</motion.span>
          </span>
        )}
        <button
          type="button"
          onClick={() => {
            play('click');
            setSheetOpen(true);
          }}
          aria-label={t('Daftar shortcut (?)', 'Keyboard shortcuts (?)')}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-brand-soft hover:bg-white/10 hover:text-white"
        >
          <Keyboard className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <ShortcutSheet open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  );
}
