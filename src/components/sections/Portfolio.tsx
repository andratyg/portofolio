"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, m as motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { SectionHeading, useT } from '@/components/site/ui';
import { ZoomLink } from '@/components/site/zoom-link';
import type { Project } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PortfolioProps {
  initialProjects?: Project[];
}

type Filter = 'all' | Project['type'];

const TYPE_LABEL: Record<Project['type'], string> = { web: 'Web', ui: 'UI/UX', backend: 'Backend' };

/** A row of film sprocket holes. */
const Sprockets = () => (
  <div aria-hidden="true" className="sprockets mx-2 my-1.5 h-2.5 rounded-sm bg-[repeating-linear-gradient(90deg,rgb(var(--sheet)/0.85)_0_10px,transparent_10px_22px)]" />
);

function FilmCard({ project, index, wide }: { project: Project; index: number; wide: boolean }) {
  const { language } = useLanguage();
  const t = useT();
  const frameRef = useRef<HTMLDivElement>(null);
  // The print "develops" from grey to colour the first time it is on screen.
  const developed = useInView(frameRef, { once: true, amount: 0.4 });
  const title = language === 'id' ? project.titleId || project.titleEn : project.titleEn || project.titleId;
  const description =
    language === 'id'
      ? project.shortDescriptionId || project.shortDescriptionEn
      : project.shortDescriptionEn || project.shortDescriptionId;
  const href = `/projects/${project.id}`;
  const tech = (project.technologies ?? []).slice(0, wide ? 6 : 4);
  const frameNo = `${String(index + 1).padStart(2, '0')}A`;

  return (
    <article
      data-zoom-root
      className={cn(
        'group ink-box flex h-full flex-col overflow-hidden bg-sheet text-ink transition-[transform,box-shadow] duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-ink-lg',
        wide && 'lg:flex-row',
      )}
    >
      <div ref={frameRef} className={cn('shrink-0 bg-ink', wide && 'lg:w-[58%]')}>
        <Sprockets />
        <ZoomLink
          href={href}
          image={project.imageUrl}
          tabIndex={-1}
          aria-hidden="true"
          data-zoom-source
          data-developed={developed}
          className={cn('develop relative mx-2 block aspect-[16/10] overflow-hidden rounded-sm bg-brand-deep', wide && 'lg:aspect-[16/11]')}
        >
          {project.imageUrl ? (
            <Image
              src={project.imageUrl}
              alt=""
              fill
              loading="lazy"
              sizes={wide ? '(max-width: 1024px) 100vw, 640px' : '(max-width: 1024px) 100vw, 380px'}
              className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center font-display text-4xl font-extrabold text-white/40">
              {title.slice(0, 2)}
            </span>
          )}
        </ZoomLink>
        <div className="flex items-center justify-between px-3 pt-1.5 font-code text-xs font-bold text-pop">
          <span>{frameNo}</span>
          <span aria-hidden="true">▶</span>
          <span>{TYPE_LABEL[project.type] ?? project.type}</span>
        </div>
        <Sprockets />
      </div>

      <div className={cn('flex flex-1 flex-col p-5 sm:p-6', wide && 'lg:p-8')}>
        <h3 className={cn('font-display font-extrabold leading-tight tracking-[-0.03em]', wide ? 'text-3xl sm:text-4xl' : 'text-2xl')}>
          <ZoomLink href={href} image={project.imageUrl} className="hover:text-brand">
            {title}
          </ZoomLink>
        </h3>
        {description && <p className={cn('mt-3 text-ink-muted', wide ? 'line-clamp-4 text-lg' : 'line-clamp-3')}>{description}</p>}

        {tech.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={t('Teknologi', 'Technologies')}>
            {tech.map((item) => (
              <li key={item} className="rounded border-2 border-ink/15 px-2 py-0.5 text-xs font-semibold">
                {item}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-6">
          <ZoomLink
            href={href}
            image={project.imageUrl}
            className="inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-brand"
          >
            <span className="ink-link">{t('Baca ceritanya', 'Read the story')}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </ZoomLink>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-display font-bold hover:text-brand"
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
              className="inline-flex min-h-[44px] items-center gap-1 font-display font-bold hover:text-brand"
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

/** Wide, tall-enough screens without reduced motion get the scrolling film roll. */
function useFilmRollMode() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
    const update = () => setOn(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return on;
}

// Where the roll pins: just under the 64px navbar.
const PIN_TOP = 96;
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/**
 * The projects as one strip of film. The strip pins under the navbar and
 * slides sideways as the page scrolls, like winding a roll through a camera.
 */
/**
 * Distance from the top of the document, from layout alone. The section is
 * scaled while it zooms in, and a measured rect would be off by that scale.
 */
function pageTop(el: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
  return top;
}

function FilmRoll({ items, projects }: { items: Project[]; projects: Project[] }) {
  const t = useT();
  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const metrics = useRef({ start: 0, distance: 0 });
  const [size, setSize] = useState({ pin: 0, distance: 0 });
  const { scrollY } = useScroll();
  const x = useTransform(scrollY, (y) => -clamp(y - metrics.current.start, 0, metrics.current.distance));
  const progress = useTransform(scrollY, (y) =>
    metrics.current.distance ? clamp((y - metrics.current.start) / metrics.current.distance, 0, 1) : 1,
  );

  useEffect(() => {
    const track = trackRef.current;
    const pin = pinRef.current;
    const strip = stripRef.current;
    if (!track || !pin || !strip) return;
    const measure = () => {
      const distance = Math.max(0, strip.scrollWidth - document.documentElement.clientWidth);
      metrics.current = { start: pageTop(track) - PIN_TOP, distance };
      setSize((prev) => (prev.pin === pin.offsetHeight && prev.distance === distance ? prev : { pin: pin.offsetHeight, distance }));
    };
    measure();
    // The page above can grow (images, the bio), which moves where the roll starts.
    const observer = new ResizeObserver(measure);
    observer.observe(strip);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, [items.length]);

  // Tabbing to a card that is still off to the right scrolls the page until it is in view.
  const revealFocused = (event: React.FocusEvent<HTMLLIElement>) => {
    const { start, distance } = metrics.current;
    const shift = clamp(event.currentTarget.offsetLeft - (stripRef.current?.offsetLeft ?? 0), 0, distance);
    window.scrollTo({ top: start + shift });
  };

  return (
    <div ref={trackRef} style={{ height: size.pin + size.distance }}>
      <div ref={pinRef} className="sticky" style={{ top: PIN_TOP }}>
        {/* overflow-hidden containers still scroll to a focused child; keep this one at 0. */}
        <div className="overflow-hidden" onScroll={(e) => (e.currentTarget.scrollLeft = 0)}>
          <motion.ul
            ref={stripRef}
            style={{ x }}
            className="flex w-max gap-8 px-[max(1rem,calc((100vw-72rem)/2+1.5rem))] pb-3"
          >
            {items.map((project, i) => (
              <motion.li
                key={project.id}
                onFocus={revealFocused}
                initial={{ opacity: 0, y: 40, rotate: i % 2 ? 2 : -2 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ type: 'spring', stiffness: 200, damping: 24, delay: Math.min(i, 3) * 0.08 }}
                className="w-[400px] shrink-0"
              >
                <FilmCard project={project} index={projects.indexOf(project)} wide={false} />
              </motion.li>
            ))}
          </motion.ul>
        </div>
        {size.distance > 0 && (
          <div aria-hidden="true" className="mx-auto mt-5 flex max-w-6xl items-center gap-4 px-6">
            <span className="font-hand text-xl text-pop">{t('gulung terus', 'keep winding')}</span>
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              <motion.span style={{ scaleX: progress }} className="block h-full origin-left rounded-full bg-pop" />
            </span>
          </div>
        )}
      </div>
    </div>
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
  const filmRoll = useFilmRollMode() && !loading && visible.length > 1;

  return (
    <section id="portfolio" className="canvas-dots scroll-mt-20 border-t-2 border-ink bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-8">
          <SectionHeading
            number="02"
            label={t('Karya', 'Work')}
            title={t('Satu rol film, isinya karya', 'One roll of film, all work')}
            note={t('tiap bingkai satu proyek', 'one frame per project')}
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
                      'inline-flex min-h-[44px] items-center gap-2 rounded-md border-2 border-ink px-4 font-display text-sm font-extrabold transition-[background-color,transform]',
                      selected ? 'bg-pop text-ink' : 'bg-sheet text-ink hover:-translate-y-0.5',
                    )}
                  >
                    {value === 'all' ? t('Semua', 'All') : TYPE_LABEL[value]}
                    <span className="tabular-nums text-ink-muted">{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {!filmRoll && (
          <div className="mt-14">
            {loading ? (
              <div className="grid gap-6 lg:grid-cols-3" aria-busy="true" aria-label={t('Memuat proyek', 'Loading projects')}>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-[420px] animate-pulse rounded-lg border-2 border-white/30 bg-brand-deep" />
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
                        <FilmCard project={project} index={projects.indexOf(project)} wide={wide} />
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </motion.ul>
            )}
          </div>
        )}
      </div>

      {filmRoll && (
        <div className="mt-14">
          <FilmRoll items={visible} projects={projects} />
        </div>
      )}
    </section>
  );
};
