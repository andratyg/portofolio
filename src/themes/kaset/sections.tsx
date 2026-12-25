"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Github } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useT } from '@/components/site/ui';
import { ZoomLink } from '@/components/site/zoom-link';
import type { Project } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useProjectStore } from '@/stores/ProjectStore';
import { mainLabel, paperLabel, paperPanel } from './labels';

const TYPE_LABEL: Record<Project['type'], string> = { web: 'Web', ui: 'UI/UX', backend: 'Backend' };

const pick = (language: string, id?: string, en?: string) => (language === 'id' ? id || en : en || id) ?? '';

function ProjectImage({ project, title, sizes }: { project: Project; title: string; sizes: string }) {
  return project.imageUrl ? (
    <Image src={project.imageUrl} alt="" fill loading="lazy" sizes={sizes} className="object-cover object-top" />
  ) : (
    <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-display text-3xl font-extrabold text-white/60">
      {title.slice(0, 2)}
    </span>
  );
}

/** One project on a sheet of paper: its picture beside what it is and how it was made. */
function ProjectSheet({ project, title }: { project: Project; title: string }) {
  const t = useT();
  const { language } = useLanguage();
  const href = `/projects/${project.id}`;
  const description = pick(language, project.shortDescriptionId, project.shortDescriptionEn);
  const story = [
    { label: t('Masalahnya', 'The problem'), text: pick(language, project.problemId, project.problemEn) },
    { label: t('Jawabannya', 'The answer'), text: pick(language, project.solutionId, project.solutionEn) },
  ].filter(({ text }) => text);

  return (
    <article
      data-zoom-root
      className={cn(paperPanel, 'overflow-hidden lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr]')}
    >
      <ZoomLink
        href={href}
        image={project.imageUrl}
        tabIndex={-1}
        aria-hidden="true"
        data-zoom-source
        className="relative block aspect-video border-b-2 border-ink bg-brand lg:border-r-2"
      >
        <ProjectImage key={project.id} project={project} title={title} sizes="(max-width: 1024px) 92vw, 480px" />
      </ZoomLink>

      <div className="p-5 sm:p-7 lg:row-span-2">
        <p className="text-sm font-semibold text-ink-muted">
          {TYPE_LABEL[project.type] ?? project.type}
          {project.featured && t(', karya andalan', ', featured')}
        </p>
        <h3 className="mt-1 text-[clamp(1.6rem,3vw,2.25rem)] font-extrabold leading-[1.05] tracking-[-0.03em]">
          <ZoomLink href={href} image={project.imageUrl} className="hover:underline hover:decoration-pop hover:decoration-4">
            {title}
          </ZoomLink>
        </h3>
        {description && <p className="mt-3 leading-relaxed">{description}</p>}

        <div className="mt-5 flex flex-wrap gap-3">
          <ZoomLink href={href} image={project.imageUrl} className={mainLabel}>
            {t('Lihat detailnya', 'See the details')}
          </ZoomLink>
          {project.demoUrl && (
            <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className={cn(paperLabel, 'min-h-[48px]')}>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              {t('Coba demonya', 'Try the demo')}
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={cn(paperLabel, 'min-h-[48px]')}>
              <Github className="h-4 w-4" aria-hidden="true" />
              {t('Kodenya', 'The code')}
            </a>
          )}
        </div>

        {story.length > 0 && (
          <dl className="mt-6 grid gap-4 border-t-2 border-line pt-4 sm:grid-cols-2">
            {story.map(({ label, text }) => (
              <div key={label}>
                <dt className="text-sm font-bold text-ink-muted">{label}</dt>
                <dd className="mt-1 line-clamp-4 text-sm leading-relaxed">{text}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {project.technologies?.length > 0 && (
        <div className="px-5 pb-6 sm:px-7 lg:pt-5">
          <p className="text-sm font-bold text-ink-muted">{t('Teknologi', 'Built with')}</p>
          <p className="mt-1 text-sm font-semibold leading-relaxed">{project.technologies.join(', ')}</p>
        </div>
      )}
    </article>
  );
}

/** The project picked last, so coming back from its page does not start over at the first one. */
let lastPicked = 0;

/** Every project in a row to pick from, with the picked one opened below. Featured work comes first. */
export function ProjectGarden() {
  const t = useT();
  const { language } = useLanguage();
  const { play: sfx } = useAudioFX();
  const { projects, isLoading } = useProjectStore();
  const reduce = useReducedMotion();
  const stripRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(lastPicked);
  const items = useMemo(() => [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)), [projects]);
  const current = Math.min(active, items.length - 1);

  // Keep the picked project in the middle of the row, without moving the page around it
  useEffect(() => {
    const strip = stripRef.current;
    const item = strip?.children[current];
    if (!strip || !(item instanceof HTMLElement)) return;
    strip.scrollTo({
      left: item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2,
      behavior: reduce ? 'auto' : 'smooth',
    });
  }, [current, reduce]);

  if (items.length === 0) {
    return (
      <div>
        <p role="status" className="text-lg font-semibold">
          {isLoading ? t('Memuat karya...', 'Loading projects...') : t('Belum ada karya.', 'No projects yet.')}
        </p>
        {!isLoading && (
          <Link href="/projects" className={cn(mainLabel, 'mt-5')}>
            {t('Buka halaman karya', 'Open the projects page')}
          </Link>
        )}
      </div>
    );
  }

  const project = items[current];
  const title = pick(language, project.titleId, project.titleEn);

  const go = (index: number) => {
    const next = (index + items.length) % items.length;
    if (next === current) return;
    sfx('tab');
    lastPicked = next;
    setActive(next);
  };

  return (
    <div>
      <div className="flex min-h-[44px] items-center justify-between gap-4">
        <p className="font-semibold">{t(`${items.length} karya`, `${items.length} project${items.length === 1 ? '' : 's'}`)}</p>
        {items.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go(current - 1)}
              aria-label={t('Karya sebelumnya', 'Previous project')}
              className={cn(paperLabel, 'w-11 px-0')}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <span aria-hidden="true" className="min-w-[6ch] text-center text-sm font-semibold tabular-nums">
              {current + 1} / {items.length}
            </span>
            <button
              type="button"
              onClick={() => go(current + 1)}
              aria-label={t('Karya berikutnya', 'Next project')}
              className={cn(paperLabel, 'w-11 px-0')}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {t(`Karya ${current + 1} dari ${items.length}: ${title}`, `Project ${current + 1} of ${items.length}: ${title}`)}
      </p>

      {items.length > 1 && (
        <ul ref={stripRef} className="relative -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-1">
          {items.map((item, index) => {
            const name = pick(language, item.titleId, item.titleEn);
            const picked = index === current;
            return (
              <li key={item.id} className="w-28 shrink-0">
                <button
                  type="button"
                  onClick={() => go(index)}
                  aria-pressed={picked}
                  className="group block w-full rounded-md text-left"
                >
                  <span
                    className={cn(
                      'relative block aspect-[4/3] overflow-hidden rounded-md border-2 bg-brand-deep',
                      picked ? 'border-pop ring-2 ring-pop' : 'border-ink',
                    )}
                  >
                    <ProjectImage project={item} title={name} sizes="112px" />
                  </span>
                  <span className={cn('mt-1.5 line-clamp-2 text-sm leading-snug group-hover:underline', picked ? 'font-extrabold text-pop' : 'font-semibold')}>
                    {name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-3">
        <ProjectSheet project={project} title={title} />
      </div>

      <Link href="/projects" className="mt-8 inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold">
        <span className="underline decoration-pop decoration-2 underline-offset-4">
          {t('Buka halaman semua karya', 'Open the page with every project')}
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
    </div>
  );
}
