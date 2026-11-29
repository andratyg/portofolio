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
  green: 'bg-angkot text-white',
  yellow: 'bg-trayek text-ink',
  paper: 'bg-sheet text-ink',
};

/** Section label written like the route plate on an angkot windscreen. */
export function SectionPlate({ number, label, className }: { number: string; label: string; className?: string }) {
  return (
    <span className={cn('trayek-plate wiggle', className)}>
      <span className="tabular-nums">{number}</span>
      <span aria-hidden="true" className="h-3 w-[2px] bg-ink" />
      <span>{label}</span>
    </span>
  );
}

export function SectionHeading({
  number,
  label,
  title,
  note,
  className,
  invert = false,
}: {
  number: string;
  label: string;
  title: React.ReactNode;
  note?: string;
  className?: string;
  invert?: boolean;
}) {
  return (
    <div className={cn('max-w-3xl', className)}>
      <SectionPlate number={number} label={label} />
      <h2
        className={cn(
          'mt-5 text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]',
          invert ? 'text-white' : 'text-ink',
        )}
      >
        {title}
      </h2>
      {note && (
        <p className={cn('mt-3 font-hand text-2xl', invert ? 'text-trayek' : 'text-angkot')}>{note}</p>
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
