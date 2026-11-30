"use client";

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';

/**
 * Opening a project zooms into it, the way double-clicking a frame in Figma
 * fills the screen with it: the project's picture grows from where it sits on
 * the page to the whole viewport, the project page loads underneath, and the
 * picture then fades away to show it.
 */

type Zoom = { id: number; href: string; rect: { top: number; left: number; width: number; height: number }; image?: string };

let current: Zoom | null = null;
let nextId = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const setZoom = (zoom: Zoom | null) => {
  current = zoom;
  emit();
};

type ZoomLinkProps = Omit<React.ComponentProps<typeof Link>, 'href'> & {
  href: string;
  /** The project's picture, shown while zooming. */
  image?: string;
};

/**
 * A link to a project page that zooms in on the way. The zoom starts from the
 * closest `[data-zoom-source]` inside the same `[data-zoom-root]`, or from the
 * link itself. Middle clicks, modifier clicks and reduced motion skip the zoom.
 */
export function ZoomLink({ href, image, onClick, ...props }: ZoomLinkProps) {
  const router = useRouter();
  const reduce = useReducedMotion();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || reduce) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const link = event.currentTarget;
    const source = link.closest('[data-zoom-root]')?.querySelector<HTMLElement>('[data-zoom-source]') ?? link;
    const { top, left, width, height } = source.getBoundingClientRect();
    setZoom({ id: nextId++, href, rect: { top, left, width, height }, image });
    router.push(href);
  };

  return <Link href={href} onClick={handleClick} {...props} />;
}

/** Draws the zoom over every page. Mounted once, in the root layout. */
export function ZoomOverlay() {
  const zoom = useSyncExternalStore(subscribe, () => current, () => null);
  const pathname = usePathname();
  const [grown, setGrown] = useState(false);
  const arrived = Boolean(zoom && pathname === zoom.href);

  // A fresh zoom starts small again.
  useEffect(() => setGrown(false), [zoom?.id]);

  // Fade away once the picture fills the screen and the project page is there.
  useEffect(() => {
    if (zoom && grown && arrived) {
      const timer = window.setTimeout(() => setZoom(null), 120);
      return () => window.clearTimeout(timer);
    }
  }, [zoom, grown, arrived]);

  // Never leave the screen covered if the page fails to load.
  useEffect(() => {
    if (!zoom) return;
    const timer = window.setTimeout(() => setZoom(null), 6000);
    return () => window.clearTimeout(timer);
  }, [zoom]);

  return (
    <AnimatePresence>
      {zoom && (
        <motion.div
          key={zoom.id}
          aria-hidden="true"
          initial={{ ...zoom.rect, borderRadius: 4 }}
          animate={{ top: 0, left: 0, width: '100vw', height: '100vh', borderRadius: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeOut' } }}
          transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
          onAnimationComplete={() => setGrown(true)}
          className="pointer-events-none fixed z-[200] overflow-hidden border-2 border-ink bg-brand-deep"
        >
          {zoom.image && (
            // Same size the project cards request, so the picture is usually already cached.
            <Image src={zoom.image} alt="" fill sizes="(max-width: 1024px) 100vw, 640px" className="object-cover object-top" />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
