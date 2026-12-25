"use client"

import React, { useSyncExternalStore, type ReactNode } from 'react';
import { ArrowLeft, ExternalLink, Plus, type LucideIcon } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/*
 * A list and the form that fills it. On a wide screen both show. Below `xl` only one of the two
 * does, and the list comes first: under the form it sat three and a half screens down.
 */

/** The same widths as `max-xl` in the classes below. */
const NARROW = 'not all and (min-width: 1280px)';
const watchWidth = (onChange: () => void) => {
  const query = window.matchMedia(NARROW);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
export const useNarrowScreen = () => useSyncExternalStore(watchWidth, () => window.matchMedia(NARROW).matches, () => false);

export const formPaneId = (section: string) => `admin-form-${section}`;

export function FormPane({ section, title, open, onBack, className, children }: {
  section: string;
  title: string;
  open: boolean;
  onBack: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={formPaneId(section)} aria-label={title} tabIndex={-1} className={cn('focus:outline-none', !open && 'max-xl:hidden', className)}>
      <Button type="button" variant="outline" onClick={onBack} className="mb-6 h-auto min-h-11 whitespace-normal rounded-xl px-4 text-left font-bold xl:hidden">
        <ArrowLeft aria-hidden /> Kembali ke daftar
      </Button>
      {children}
    </section>
  );
}

export function ListPane({ formOpen, addLabel, onAdd, className, children }: {
  formOpen: boolean;
  addLabel: string;
  onAdd: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-6', formOpen && 'max-xl:hidden', className)}>
      <Button type="button" onClick={onAdd} className="h-auto min-h-12 w-full whitespace-normal rounded-2xl font-bold sm:w-auto sm:self-start sm:px-6 xl:hidden">
        <Plus aria-hidden /> {addLabel}
      </Button>
      {children}
    </div>
  );
}

/** One item of a list. Its buttons move below the text when the row is too narrow for both. */
export function ListRow({ picture, title, meta, actions, className, children }: {
  picture: ReactNode;
  title: ReactNode;
  meta: ReactNode;
  actions: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Card className={cn('flex flex-wrap items-center gap-3 rounded-2xl border-none p-3 transition-colors hover:bg-muted/30 sm:p-4', className)}>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted text-primary sm:h-14 sm:w-14">
        {picture}
      </div>
      <div className="relative min-w-0 flex-1 basis-28">
        <h4 className="line-clamp-3 break-words text-sm font-black leading-snug">{title}</h4>
        <p className="mt-0.5 line-clamp-2 text-xs font-medium text-muted-foreground">{meta}</p>
      </div>
      <div className="ml-auto flex shrink-0 gap-1">{actions}</div>
      {children}
    </Card>
  );
}

/** Always visible, because a phone has no hover, and as big as a thumb. */
export function RowAction({ icon: Icon, label, className, ...props }: { icon: LucideIcon; label: string } & ButtonProps) {
  return (
    <Button type="button" variant="ghost" size="icon" aria-label={label} title={label} className={cn('h-11 w-11 shrink-0 rounded-xl', className)} {...props}>
      <Icon aria-hidden />
    </Button>
  );
}

/** Opens the public page of an item in a new tab. */
export function RowLink({ label, href }: { label: string; href: string }) {
  return (
    <Button asChild variant="ghost" size="icon" className="h-11 w-11 shrink-0 rounded-xl text-muted-foreground">
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
        <ExternalLink aria-hidden />
      </a>
    </Button>
  );
}
