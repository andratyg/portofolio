"use client";

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { SectionHeading, useT } from '@/components/site/ui';
import type { Project } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PortfolioProps {
  initialProjects?: Project[];
}

type Filter = 'all' | Project['type'];

const TYPE_LABEL: Record<Project['type'], { id: string; en: string }> = {
  web: { id: 'Web', en: 'Web' },
  ui: { id: 'UI/UX', en: 'UI/UX' },
  backend: { id: 'Backend', en: 'Backend' },
};

function ProjectCard({ project, index, wide }: { project: Project; index: number; wide: boolean }) {
  const { language } = useLanguage();
  const t = useT();
  const title = language === 'id' ? project.titleId || project.titleEn : project.titleEn || project.titleId;
  const description =
    language === 'id'
      ? project.shortDescriptionId || project.shortDescriptionEn
      : project.shortDescriptionEn || project.shortDescriptionId;
  const href = `/projects/${project.id}`;
  const tech = (project.technologies ?? []).slice(0, wide ? 6 : 4);

  return (
    <article
      className={cn(
        'group ink-box flex h-full flex-col overflow-hidden bg-sheet transition-[transform,box-shadow] duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-ink-lg',
        wide && 'lg:flex-row',
      )}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className={cn(
          'relative block aspect-[16/10] shrink-0 overflow-hidden border-b-2 border-ink bg-paper-soft',
          wide && 'lg:aspect-auto lg:w-[58%] lg:border-b-0 lg:border-r-2',
        )}
      >
        {project.imageUrl ? (
          <Image
            src={project.imageUrl}
            alt=""
            fill
            loading="lazy"
            sizes={wide ? '(max-width: 1024px) 100vw, 640px' : '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 380px'}
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center font-display text-4xl font-extrabold text-ink/20">
            {title.slice(0, 2)}
          </span>
        )}
        <span className="trayek-plate absolute left-3 top-3 -rotate-3 shadow-ink">
          {TYPE_LABEL[project.type]?.[language] ?? project.type}
        </span>
      </Link>

      <div className={cn('flex flex-1 flex-col p-5 sm:p-6', wide && 'lg:p-8')}>
        <span className="font-display text-sm font-extrabold tabular-nums text-ink-muted">
          No. {String(index + 1).padStart(2, '0')}
        </span>
        <h3
          className={cn(
            'mt-1 font-display font-extrabold leading-tight tracking-[-0.03em] text-ink',
            wide ? 'text-3xl sm:text-4xl' : 'text-2xl',
          )}
        >
          <Link href={href} className="hover:text-angkot">
            {title}
          </Link>
        </h3>
        {description && (
          <p className={cn('mt-3 text-ink-muted', wide ? 'line-clamp-4 text-lg' : 'line-clamp-3')}>{description}</p>
        )}

        {tech.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={t('Teknologi', 'Technologies')}>
            {tech.map((item) => (
              <li key={item} className="rounded border-2 border-ink/15 px-2 py-0.5 text-xs font-semibold text-ink">
                {item}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-6">
          <Link
            href={href}
            className="inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-angkot hover:underline hover:decoration-2 hover:underline-offset-4"
          >
            {t('Baca ceritanya', 'Read the story')}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-display font-bold text-ink hover:text-angkot"
            >
              Demo
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{t(`untuk ${title} (tab baru)`, `for ${title} (new tab)`)}</span>
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-display font-bold text-ink hover:text-angkot"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              {t('Kode', 'Code')}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export const Portfolio = ({ initialProjects }: PortfolioProps) => {
  const t = useT();
  const reduce = useReducedMotion();
  const { projects: storeProjects, isLoading } = useProjectStore();
  const [filter, setFilter] = useState<Filter>('all');

  const projects = useMemo(() => {
    const list = storeProjects.length > 0 ? storeProjects : initialProjects ?? [];
    // Featured project first, then the rest in their saved order.
    return [...list].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  }, [storeProjects, initialProjects]);

  const types = useMemo(
    () => (Object.keys(TYPE_LABEL) as Project['type'][]).filter((type) => projects.some((p) => p.type === type)),
    [projects],
  );
  const visible = filter === 'all' ? projects : projects.filter((p) => p.type === filter);
  const loading = isLoading && projects.length === 0;

  return (
    <section id="portfolio" className="halftone scroll-mt-20 border-t-2 border-ink bg-paper-soft py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            number="02"
            label={t('Karya', 'Work')}
            title={t('Yang sudah saya bangun', "Things I've built")}
            note={t('klik kartunya untuk cerita lengkap', 'open a card for the full story')}
          />

          {types.length > 1 && (
            <div role="group" aria-label={t('Saring jenis proyek', 'Filter by project type')} className="flex flex-wrap gap-2">
              {(['all', ...types] as Filter[]).map((value) => {
                const count = value === 'all' ? projects.length : projects.filter((p) => p.type === value).length;
                const selected = filter === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setFilter(value)}
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-2 rounded-md border-2 border-ink px-4 font-display text-sm font-extrabold transition-[background-color,box-shadow,transform]',
                      selected ? 'bg-ink text-paper' : 'bg-sheet text-ink hover:-translate-y-0.5 hover:shadow-ink',
                    )}
                  >
                    {value === 'all' ? t('Semua', 'All') : TYPE_LABEL[value].id}
                    <span className={cn('tabular-nums', selected ? 'text-trayek' : 'text-ink-muted')}>{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-14">
          {loading ? (
            <div className="grid gap-6 lg:grid-cols-3" aria-busy="true" aria-label={t('Memuat proyek', 'Loading projects')}>
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-[380px] animate-pulse rounded-lg border-2 border-ink/20 bg-paper" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <p className="ink-box bg-sheet p-8 text-center font-display text-lg font-bold text-ink-muted">
              {t('Belum ada proyek di kategori ini.', 'No projects in this category yet.')}
            </p>
          ) : (
            <motion.ul layout={!reduce} className="grid gap-6 lg:grid-cols-3 lg:gap-8">
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((project, i) => {
                  const wide = i === 0 && visible.length > 1;
                  return (
                    <motion.li
                      key={project.id}
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0, y: 32, rotate: wide ? 0 : i % 2 ? 1.5 : -1.5 }}
                      whileInView={reduce ? undefined : { opacity: 1, y: 0, rotate: 0 }}
                      exit={reduce ? undefined : { opacity: 0, scale: 0.95 }}
                      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                      transition={{ type: 'spring', stiffness: 200, damping: 24, delay: wide ? 0 : (i % 3) * 0.08 }}
                      className={cn(wide && 'lg:col-span-3')}
                    >
                      <ProjectCard project={project} index={projects.indexOf(project)} wide={wide} />
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>
      </div>
    </section>
  );
};
