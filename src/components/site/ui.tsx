"use client";

import React from 'react';
import { m as motion, useReducedMotion } from 'framer-motion';
import { useLanguage } from '@/components/providers/LanguageContext';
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

/** Section heading on the blue canvas: frame label, large white title, handwritten note. */
export function SectionHeading({
  number,
  label,
  title,
  note,
  className,
}: {
  number: string;
  label: string;
  title: React.ReactNode;
  note?: string;
  className?: string;
}) {
  return (
    <div className={cn('max-w-3xl', className)}>
      <FrameLabel number={number} label={label} />
      <h2 className="mt-3 text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-white">
        {title}
      </h2>
      {note && <p className="mt-3 font-hand text-2xl text-pop">{note}</p>}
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
  const reduce = useReducedMotion();
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ type: 'spring', stiffness: 220, damping: 26, delay }}
    >
      {children}
    </Component>
  );
}
