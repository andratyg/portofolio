"use client";

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { SectionHeading, useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

/**
 * Pieces shared by every page outside the home page, so they read as more
 * frames of the same canvas: a back link, the page title in the section
 * heading style, filter chips, text fields and a pager.
 */

/** Text field on a sheet card, the same one the contact form uses. */
export const field =
  'block w-full rounded-md border-2 border-ink bg-white px-4 py-3 text-base text-ink placeholder:text-ink-muted';

/** White sheet card with an ink outline. */
export const sheet = 'ink-box bg-sheet text-ink';

/** "Back" link on the blue canvas. */
export function BackLink({ href = '/', label, className }: { href?: string; label?: string; className?: string }) {
  const t = useT();
  return (
    <Link
      href={href}
      className={cn('group inline-flex min-h-[44px] items-center gap-2 font-code text-sm text-brand-soft hover:text-white', className)}
    >
      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
      {label ?? t('Kembali ke beranda', 'Back to home')}
    </Link>
  );
}

/** Top of a page: back link, frame label, the page's h1 and an optional handwritten note. */
export function PageHeader({
  number,
  label,
  title,
  note,
  back,
  children,
  className,
}: {
  number: string;
  label: string;
  title: string;
  note?: string;
  back?: { href: string; label?: string } | false;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('mx-auto max-w-6xl px-4 sm:px-6', className)}>
      {back !== false && <BackLink href={back?.href ?? '/'} label={back?.label} className="mb-8" />}
      <SectionHeading as="h1" number={number} label={label} title={title} note={note} />
      {children}
    </header>
  );
}

/** Blue page body with the dotted canvas, under the fixed navbar. */
export function PageCanvas({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('canvas-dots min-h-screen bg-brand pb-24 pt-28 text-white sm:pt-32', className)}>{children}</div>;
}

/** Filter chip on the blue canvas; the selected one turns yellow. */
export function Chip({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-md border-2 border-ink px-3 font-display text-sm font-extrabold text-ink transition-[background-color,transform]',
        selected ? 'bg-pop' : 'bg-sheet hover:-translate-y-0.5',
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Page numbers under a list. */
export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  const t = useT();
  if (pages <= 1) return null;
  const step = 'ink-box ink-press inline-flex min-h-[44px] items-center gap-1 bg-sheet px-3 font-display text-sm font-extrabold text-ink disabled:pointer-events-none disabled:opacity-50';
  return (
    <nav aria-label={t('Halaman daftar', 'List pages')} className="flex flex-wrap items-center justify-center gap-2">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} className={step}>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        {t('Sebelumnya', 'Previous')}
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? 'page' : undefined}
          className={cn(
            'inline-flex h-11 w-11 items-center justify-center rounded-md border-2 border-ink font-display font-extrabold text-ink',
            n === page ? 'bg-pop' : 'bg-sheet hover:-translate-y-0.5',
          )}
        >
          {n}
        </button>
      ))}
      <button type="button" onClick={() => onChange(page + 1)} disabled={page === pages} className={step}>
        {t('Berikutnya', 'Next')}
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
