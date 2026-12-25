"use client";

import React from 'react';
import { m as motion } from 'framer-motion';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useActiveFrame, useRegisterFrame } from '@/components/site/frame-cursor';
import { cn } from '@/lib/utils';

/** Pick the Indonesian or English string for the active language. */
export function useT() {
  const { language } = useLanguage();
  return React.useCallback((id: string, en: string) => (language === 'id' ? id : en), [language]);
}

export const inkButton = {
  base:
    'ink-box ink-press inline-flex min-h-[48px] items-center justify-center gap-2 px-5 font-display text-base font-extrabold',
  pop: 'bg-pop text-ink',
  sheet: 'bg-sheet text-ink',
  brand: 'bg-brand text-white',
};

/** Frame name, as Figma prints it above a frame on the canvas. */
export function FrameLabel({ number, label, className }: { number: string; label: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 font-code text-sm text-brand-soft', className)}>
      <span aria-hidden="true" className="text-base leading-none">#</span>
      <span className="tabular-nums">{number}</span>
      <span aria-hidden="true">/</span>
      <span>{label}</span>
    </span>
  );
}

const HANDLES = ['-left-[7px] -top-[7px]', '-right-[7px] -top-[7px]', '-bottom-[7px] -left-[7px]', '-bottom-[7px] -right-[7px]'];

/** Selection outline drawn around a heading when the "Nara" cursor arrives at it. */
function FrameSelection() {
  return (
    <span
      aria-hidden="true"
      style={{ '--d': '0.45s' } as React.CSSProperties}
      className="select-draw pointer-events-none absolute -inset-3 border-2 border-white"
    >
      {HANDLES.map((pos, i) => (
        <span
          key={pos}
          style={{ '--d': `${0.85 + i * 0.05}s` } as React.CSSProperties}
          className={cn('handle-pop absolute h-3.5 w-3.5 border-2 border-ink bg-white', pos)}
        />
      ))}
    </span>
  );
}

/**
 * For content that waits, faded or shifted, until it is scrolled to: with reduced motion it is in
 * place from the start. This has to be CSS. The server cannot know the setting, so markup that
 * depends on it would not match the server's HTML, and the page would fail to start.
 */
export const atRest = 'motion-reduce:!transform-none motion-reduce:!opacity-100';

const rise = {
  hidden: { y: '105%', opacity: 0 },
  shown: { y: '0%', opacity: 1, transition: { type: 'spring' as const, stiffness: 260, damping: 24 } },
};

/**
 * Section heading on the blue canvas: frame label, large white title whose
 * words rise in one by one, and a handwritten note that is "written" left to
 * right after the title lands.
 */
export function SectionHeading({
  number,
  label,
  title,
  note,
  as = 'h2',
  className,
}: {
  number: string;
  label: string;
  title: string;
  note?: string;
  /** `h1` for a page's own title. It is visible from the first paint (it only slides), since it is usually the largest text on screen. */
  as?: 'h1' | 'h2';
  className?: string;
}) {
  const Heading = as;
  const selected = useActiveFrame() === number;
  const register = useRegisterFrame();
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const words = title.split(/\s+/).filter(Boolean);

  // Let the "Nara" cursor know where this heading is.
  React.useEffect(() => (headingRef.current ? register(headingRef.current) : undefined), [register]);

  return (
    <div data-frame-root className={cn('max-w-3xl', className)}>
      <FrameLabel number={number} label={label} />
      <div className="mt-3">
        <Heading
          ref={headingRef}
          data-frame={number}
          data-layer={`T  ${label}`}
          data-selected={selected}
          className="layer-hover relative inline-block text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-white [overflow-wrap:anywhere]"
        >
          {as === 'h1' ? (
            <span className="enter enter-nudge inline-block">{title}</span>
          ) : (
            <>
              <span className="sr-only">{title}</span>
              <motion.span
                aria-hidden="true"
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.07 } } }}
              >
                {words.map((word, i) => (
                  <React.Fragment key={`${word}-${i}`}>
                    {i > 0 && ' '}
                    <span className="word-mask inline-block">
                      <motion.span variants={rise} className={cn('inline-block', atRest)}>
                        {word}
                      </motion.span>
                    </span>
                  </React.Fragment>
                ))}
              </motion.span>
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1], delay: 0.25 + words.length * 0.07 }}
                className="title-mark pointer-events-none absolute -bottom-2 left-0 h-[0.14em] w-full max-w-[4em] bg-pop motion-reduce:!transform-none"
              />
            </>
          )}
          {selected && <FrameSelection />}
        </Heading>
      </div>
      {note && (
        <motion.p
          initial={{ clipPath: 'inset(-10% 100% -10% 0)' }}
          whileInView={{ clipPath: 'inset(-10% 0% -10% 0)' }}
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1], delay: 0.2 + words.length * 0.07 }}
          className="mt-3 font-hand text-2xl text-pop motion-reduce:![clip-path:none]"
        >
          {note}
        </motion.p>
      )}
    </div>
  );
}

/** Fades and lifts content in the first time it enters the viewport. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = 'div',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'li' | 'article';
}) {
  const Component = motion[as];
  return (
    <Component
      className={cn(atRest, className)}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ type: 'spring', stiffness: 220, damping: 26, delay }}
    >
      {children}
    </Component>
  );
}
