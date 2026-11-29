"use client";

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import {
  Check, Clipboard, Download, Globe, Sparkles, Terminal, Volume2, VolumeX,
} from 'lucide-react';

export interface DynamicIslandData {
  title: string;
  subtitle?: string;
  icon?: 'sound-on' | 'sound-off' | 'theme' | 'globe' | 'clipboard' | 'terminal' | 'download' | 'sparkles' | 'check';
  duration?: number;
}

const ICONS = {
  'sound-on': Volume2,
  'sound-off': VolumeX,
  theme: Sparkles,
  globe: Globe,
  clipboard: Clipboard,
  terminal: Terminal,
  download: Download,
  sparkles: Sparkles,
  check: Check,
} as const;

let lastSignature = '';
let lastTime = 0;

/** Show a short status sticker from anywhere. Duplicate calls within 90ms are dropped. */
export function notifyDynamicIsland(data: DynamicIslandData) {
  if (typeof window === 'undefined') return;
  const signature = `${data.title}|${data.subtitle ?? ''}|${data.icon ?? ''}`;
  const now = performance.now();
  if (signature === lastSignature && now - lastTime < 90) return;
  lastSignature = signature;
  lastTime = now;
  window.dispatchEvent(new CustomEvent<DynamicIslandData>('dynamic-island-notify', { detail: data }));
}

export function DynamicIslandNotification() {
  const [note, setNote] = useState<(DynamicIslandData & { key: number }) | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onNotify = (event: Event) => {
      const data = (event as CustomEvent<DynamicIslandData>).detail;
      window.clearTimeout(timer.current);
      setNote({ ...data, key: Date.now() });
      timer.current = window.setTimeout(() => setNote(null), data.duration ?? 2600);
    };
    window.addEventListener('dynamic-island-notify', onNotify);
    return () => {
      window.removeEventListener('dynamic-island-notify', onNotify);
      window.clearTimeout(timer.current);
    };
  }, []);

  const Icon = note?.icon ? ICONS[note.icon] : Check;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[100] flex justify-center px-4"
    >
      <AnimatePresence>
        {note && (
          <motion.div
            key={note.key}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, rotate: -4 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, rotate: -1.5 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            className="ink-box flex max-w-sm items-center gap-3 bg-trayek px-4 py-3 text-ink"
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-display text-sm font-extrabold leading-tight">{note.title}</p>
              {note.subtitle && <p className="truncate text-xs text-ink/80">{note.subtitle}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
