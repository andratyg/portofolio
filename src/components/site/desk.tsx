"use client";

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';
import { Headphones, Pause, Play } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

// A drag that ends right before a click should not also count as a click.
let lastDragEnd = 0;
const justDragged = () => Date.now() - lastDragEnd < 200;

/**
 * Only mouse/trackpad users can drag desk items; on touch they stay put so scrolling works.
 * Also off below the xl breakpoint, where the desk layer is hidden: Framer re-fits dragged
 * items on window resize, and measuring a hidden layer would pile every item in the middle.
 */
function useCanDrag() {
  const [canDrag, setCanDrag] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference) and (min-width: 1280px)');
    const update = () => setCanDrag(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return canDrag;
}

/**
 * Something lying on the desk. The outer layer handles dragging, the inner
 * layer plays the CSS entrance and keeps the resting tilt.
 */
export function DeskItem({
  children,
  bounds,
  rot = 0,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  bounds?: React.RefObject<HTMLElement | null>;
  rot?: number;
  delay?: number;
  className?: string;
}) {
  const canDrag = useCanDrag() && Boolean(bounds);
  return (
    <motion.div
      drag={canDrag}
      dragConstraints={bounds}
      dragElastic={0.15}
      dragMomentum={false}
      whileDrag={{ scale: 1.05, zIndex: 40 }}
      onDragEnd={() => (lastDragEnd = Date.now())}
      className={cn(canDrag && 'cursor-grab active:cursor-grabbing', className)}
    >
      <div
        style={{ '--d': `${delay}s`, '--rot': `${rot}deg`, '--rot-from': `${rot - 12}deg` } as React.CSSProperties}
        className="enter enter-pop"
      >
        {children}
      </div>
    </motion.div>
  );
}

const CODE = ['const nara = {', "  sekolah: 'SMK Wikrama',", "  suka: ['kode', 'game',", "    'foto', 'musik'],", '};'];

/** Laptop with code typing on its screen. Decorative. */
export function Laptop() {
  return (
    <div aria-hidden="true" className="w-[250px] select-none">
      <div className="rounded-t-xl border-2 border-ink bg-ink p-2 shadow-ink">
        <div className="rounded-md bg-white/[0.06] px-3 py-2.5 font-code text-[11px] leading-[1.55]">
          {CODE.map((line, i) => (
            <span
              key={line}
              style={{ '--n': line.length, '--d': `${i * 0.7}s` } as React.CSSProperties}
              className={cn('type-line', i === 0 || i === 4 ? 'text-pop' : 'text-brand-soft')}
            >
              {line}
            </span>
          ))}
          <span className="caret-blink inline-block h-3 w-1.5 translate-y-0.5 bg-white" />
        </div>
      </div>
      <div className="mx-[-10px] h-4 rounded-b-xl border-2 border-t-0 border-ink bg-sheet">
        <div className="mx-auto h-1.5 w-16 rounded-b-md bg-line" />
      </div>
    </div>
  );
}

/** "Now playing" card. The play/pause button really pauses the equalizer. */
export function NowPlaying() {
  const t = useT();
  const { play } = useAudioFX();
  const [paused, setPaused] = useState(false);
  const bars = [0, 0.15, 0.3, 0.1, 0.25];

  return (
    <div className={cn('ink-box w-[260px] bg-sheet p-3 text-ink', paused && 'is-paused')}>
      <div className="flex items-center gap-3">
        <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-end justify-center gap-[3px] rounded-md border-2 border-ink bg-brand px-1.5 pb-2">
          {bars.map((d, i) => (
            <span key={i} style={{ '--d': `${d}s` } as React.CSSProperties} className="eq-bar h-6 w-1 rounded-sm bg-white" />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted">
            <Headphones className="h-3 w-3" aria-hidden="true" />
            {paused ? t('Dijeda', 'Paused') : t('Lagi diputar', 'Now playing')}
          </p>
          <p className="truncate font-display text-base font-extrabold">{t('Lagu ngoding', 'Coding mix')}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (justDragged()) return;
            play('click');
            setPaused((p) => !p);
          }}
          aria-label={paused ? t('Putar musik', 'Play music') : t('Jeda musik', 'Pause music')}
          aria-pressed={!paused}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pop text-ink"
        >
          {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

/** Camera. Clicking fires the flash over the hero and plays a shutter sound. */
export function Camera({ onShoot }: { onShoot: () => void }) {
  const t = useT();
  const { play } = useAudioFX();
  return (
    <button
      type="button"
      onClick={() => {
        if (justDragged()) return;
        play('shutter');
        onShoot();
      }}
      aria-label={t('Ambil foto dengan kamera', 'Take a photo with the camera')}
      className="block rounded-xl transition-transform active:scale-95"
    >
      <svg viewBox="0 0 150 104" className="w-[150px]" aria-hidden="true">
        <g stroke="rgb(var(--ink))" strokeWidth="3" strokeLinejoin="round">
          <rect x="30" y="6" width="34" height="16" rx="3" fill="rgb(var(--sheet))" />
          <rect x="108" y="10" width="20" height="10" rx="2" fill="rgb(var(--pop))" />
          <rect x="4" y="18" width="142" height="80" rx="12" fill="rgb(var(--ink))" />
          <rect x="4" y="34" width="142" height="44" fill="rgb(var(--sheet))" />
          <circle cx="75" cy="58" r="30" fill="rgb(var(--ink))" />
          <circle cx="75" cy="58" r="20" fill="rgb(var(--brand))" />
          <circle cx="75" cy="58" r="9" fill="rgb(var(--ink))" />
        </g>
        <circle cx="68" cy="51" r="4" fill="white" opacity="0.8" />
      </svg>
    </button>
  );
}

/** Handheld game. Each press adds a point, with a small +1 pop. */
export function GamePhone() {
  const t = useT();
  const { play } = useAudioFX();
  const [score, setScore] = useState(0);

  return (
    <div className="w-[220px] rounded-2xl border-2 border-ink bg-ink p-2 shadow-ink">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 grid-cols-3 grid-rows-3 gap-0.5 p-1">
          <span /><span className="rounded-sm bg-sheet/80" /><span />
          <span className="rounded-sm bg-sheet/80" /><span className="rounded-sm bg-sheet/40" /><span className="rounded-sm bg-sheet/80" />
          <span /><span className="rounded-sm bg-sheet/80" /><span />
        </span>
        <button
          type="button"
          onClick={() => {
            if (justDragged()) return;
            play('success');
            setScore((s) => s + 1);
          }}
          aria-label={t(`Main game, skor sekarang ${score}`, `Play the game, current score ${score}`)}
          className="relative flex h-24 flex-1 flex-col items-center justify-center overflow-hidden rounded-md border-2 border-brand-soft/40 bg-brand-deep font-code text-white"
        >
          {score === 0 ? (
            <span className="press-blink text-xs font-bold tracking-[0.15em]">PRESS START</span>
          ) : (
            <>
              <span className="text-[10px] tracking-[0.2em] text-brand-soft">{t('SKOR', 'SCORE')}</span>
              <span className="text-2xl font-bold tabular-nums">{String(score).padStart(3, '0')}</span>
              <span key={score} aria-hidden="true" className="score-pop absolute right-3 top-2 text-sm font-bold text-pop">
                +1
              </span>
            </>
          )}
        </button>
        <span aria-hidden="true" className="flex shrink-0 flex-col gap-1.5 px-1">
          <span className="h-4 w-4 rounded-full bg-pop" />
          <span className="h-4 w-4 rounded-full bg-brand" />
        </span>
      </div>
    </div>
  );
}

/** Polaroid of the owner. */
export function Polaroid({ src, name, shake }: { src: string; name: string; shake?: number }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  // Restart the wiggle each time the camera fires.
  useEffect(() => {
    if (!shake || !ref.current) return;
    ref.current.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0deg)' }],
      { duration: 450, easing: 'ease-in-out' },
    );
  }, [shake]);

  return (
    <div ref={ref} className="ink-box relative w-[180px] bg-sheet p-2.5 pb-10">
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm border-2 border-ink bg-brand-soft">
        <Image src={src} alt={t(`Foto ${name}`, `Photo of ${name}`)} fill priority sizes="180px" className="object-cover" draggable={false} />
      </div>
      <p className="absolute bottom-2 left-3 font-hand text-xl text-ink">
        {t('ini saya', "that's me")} <span aria-hidden="true">↖</span>
      </p>
    </div>
  );
}
