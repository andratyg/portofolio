"use client";

import React from 'react';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useT } from '@/components/site/ui';
import { educationPeriod } from '@/lib/education';
import { getExperienceActivities } from '@/lib/journey';
import { pick } from '@/lib/profile';
import type { Experience } from '@/lib/types';
import { cn } from '@/lib/utils';

const RASTER_DATA_URI_RE = /^data:image\/(?:png|jpeg|webp|avif|gif);base64,[A-Za-z0-9+/=]+$/i;
const DISALLOWED_CHARS_RE = /[\s\u0000-\u001f\u007f]/;

/** Allow only safe https, single-slash relative, or base64 raster image URLs. */
export function safeExperienceImageUrl(url?: string): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed || DISALLOWED_CHARS_RE.test(trimmed)) return undefined;
  if (trimmed.startsWith('https://') && trimmed.length > 'https://'.length) return trimmed;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (RASTER_DATA_URI_RE.test(trimmed)) return trimmed;
  return undefined;
}

export { getExperienceActivities };

/** Small framed thumbnail for timeline rows; hides cleanly if URL is unsafe or fails. */
export function ExperienceThumb({ exp, className }: { exp: Experience; className?: string }) {
  const src = safeExperienceImageUrl(exp.imageUrl);
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  if (!src || failedSrc === src) return null;

  return (
    <img
      src={src}
      alt={exp.company || exp.titleId || exp.titleEn}
      loading="lazy"
      decoding="async"
      width={48}
      height={48}
      onError={() => setFailedSrc(src)}
      className={cn('h-12 w-12 shrink-0 rounded-md border-2 border-ink bg-white object-contain p-0.5', className)}
    />
  );
}

/** Full detail modal for an experience or education timeline entry. */
export function ExperienceDetailDialog({
  experience,
  open,
  onOpenChange,
}: {
  experience: Experience | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { language } = useLanguage();
  const t = useT();
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  // Radix hands focus back to a trigger. This dialog has none, so the button that opened it is
  // remembered; the keyboard would otherwise start again at the top of the page.
  const openerRef = React.useRef<HTMLElement | null>(null);

  if (!experience) return null;

  const photoUrl = safeExperienceImageUrl(experience.imageUrl);
  const showPhoto = Boolean(photoUrl && failedSrc !== photoUrl);
  const role = pick(language, experience.titleId, experience.titleEn);
  const description = pick(language, experience.descriptionId, experience.descriptionEn);
  const activities = getExperienceActivities(experience, language);
  const metaLabel = [educationPeriod(experience.year, language), experience.type?.trim()].filter(Boolean).join(' · ');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={() => {
          openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          openerRef.current?.focus();
        }}
        className={cn(
          'ink-box flex max-h-[85vh] w-[min(92vw,36rem)] flex-col gap-0 overflow-y-auto border-2 border-ink bg-sheet p-0 text-ink sm:rounded-lg',
          '[&>button:last-child]:hidden',
        )}
      >
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b-2 border-ink/15 pb-3">
            <span className="font-code text-xs font-bold uppercase tracking-wide text-ink-muted tabular-nums">
              {metaLabel}
            </span>
            <DialogClose
              aria-label={t('Tutup detail', 'Close details')}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-sheet text-ink transition-colors hover:bg-ink hover:text-sheet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogClose>
          </div>

          {showPhoto && photoUrl && (
            <div className="aspect-[16/10] w-full overflow-hidden rounded-md border-2 border-ink bg-white p-3">
              <img
                src={photoUrl}
                alt={experience.company || role}
                width={640}
                height={400}
                decoding="async"
                onError={() => setFailedSrc(photoUrl)}
                className="h-full w-full object-contain"
              />
            </div>
          )}

          <DialogHeader className="space-y-1.5 text-left">
            <DialogTitle className="font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">
              {experience.company || role}
            </DialogTitle>
            {role && (
              <DialogDescription className="text-base font-medium leading-snug text-ink-muted">
                {role}
              </DialogDescription>
            )}
          </DialogHeader>

          {description && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
              {description}
            </p>
          )}

          {activities.length > 0 && (
            <section className="space-y-2.5 border-t-2 border-ink/15 pt-4">
              <h3 className="font-display text-sm font-extrabold uppercase tracking-wide text-ink">
                {t('Yang dikerjakan & pengalaman', 'What I did & highlights')}
              </h3>
              <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
                {activities.map((item, idx) => (
                  <li key={`${idx}-${item}`}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {!description && activities.length === 0 && (
            <p className="text-sm italic text-ink-muted">
              {t('Belum ada rincian tambahan.', 'No extra details yet.')}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
