"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useT } from '@/components/site/ui';
import { ZoomLink } from '@/components/site/zoom-link';
import { RoomHeading, TONES, toneStyle } from '@/components/darkroom/ui';
import type { Project } from '@/lib/types';

const TYPE_LABEL: Record<Project['type'], string> = { web: 'Web', ui: 'UI/UX', backend: 'Backend' };

/**
 * One project as a print pegged to the line on the gallery wall. It develops
 * while it is the one in the middle, and swings a little when the wall moves.
 */
function Print({ project, developed, index }: { project: Project; developed: boolean; index: number }) {
  const { language } = useLanguage();
  const t = useT();
  const title = language === 'id' ? project.titleId || project.titleEn : project.titleEn || project.titleId;
  const description =
    language === 'id'
      ? project.shortDescriptionId || project.shortDescriptionEn
      : project.shortDescriptionEn || project.shortDescriptionId;
  const href = `/projects/${project.id}`;

  return (
    <article
      data-zoom-root
      style={{ ...toneStyle(TONES[index % TONES.length]), '--k': [1, -0.8, 1.2, -1.1, 0.9][index % 5], '--n': index } as React.CSSProperties}
      className="group flex w-[min(84vw,620px)] shrink-0 snap-center flex-col pt-7"
    >
      <div className="hang relative">
        <span aria-hidden="true" className="peg left-[18%]" />
        <span aria-hidden="true" className="peg right-[18%]" />
      <ZoomLink
        href={href}
        image={project.imageUrl}
        tabIndex={-1}
        aria-hidden="true"
        data-zoom-source
        className="print-lift block bg-sheet p-2.5 pb-9 sm:p-3 sm:pb-11"
      >
        <span data-developed={developed} className="develop relative block aspect-[4/3] overflow-hidden bg-brand-deep">
          {project.imageUrl ? (
            <Image
              src={project.imageUrl}
              alt=""
              fill
              loading="lazy"
              sizes="(max-width: 768px) 84vw, 620px"
              className="object-cover object-top"
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center font-display text-5xl font-extrabold text-white/30">
              {title.slice(0, 2)}
            </span>
          )}
        </span>
      </ZoomLink>
      </div>

      <div className="mt-5 min-w-0">
        <p className="text-sm font-semibold text-[rgb(var(--accent))]">
          {TYPE_LABEL[project.type] ?? project.type}
          {project.technologies?.length > 0 && (
            <span className="text-brand-soft"> · {project.technologies.slice(0, 4).join(', ')}</span>
          )}
        </p>
        <h3 className="mt-2 text-2xl font-extrabold leading-tight tracking-[-0.03em] text-white sm:text-3xl">
          <ZoomLink href={href} image={project.imageUrl} className="hover:text-[rgb(var(--accent))]">
            {title}
          </ZoomLink>
        </h3>
        {description && <p className="mt-2 line-clamp-2 max-w-xl text-brand-soft">{description}</p>}
        <ZoomLink
          href={href}
          image={project.imageUrl}
          className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-white"
        >
          <span className="underline decoration-[rgb(var(--accent))] decoration-2 underline-offset-4">{t('Baca ceritanya', 'Read the story')}</span>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </ZoomLink>
      </div>
    </article>
  );
}

/**
 * Ruang gelap's work section: the projects hang side by side as large prints
 * on one wall. Swipe, drag the scrollbar, press the buttons or the arrow keys.
 * The print in the middle develops from grey to colour.
 */
export function PrintGallery() {
  const t = useT();
  const { projects, isLoading } = useProjectStore();
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const [developed, setDeveloped] = useState<Set<number>>(() => new Set());

  const list = useMemo(
    () => [...projects].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))),
    [projects],
  );

  // The print that is mostly in view is "current"; a print stays developed once it has been.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const prints = Array.from(track.children) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.intersectionRatio < 0.6) return;
          const index = prints.indexOf(entry.target as HTMLElement);
          if (index < 0) return;
          setCurrent(index);
          setDeveloped((done) => (done.has(index) ? done : new Set(done).add(index)));
        });
      },
      { root: track, threshold: [0, 0.6, 1] },
    );
    prints.forEach((p) => observer.observe(p));
    return () => observer.disconnect();
  }, [list.length]);

  // The prints swing on their pegs when the wall or the page moves: scroll speed
  // pushes them, then they ease back. Written straight to a CSS variable, so no re-render.
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let swing = 0;
    let velocity = 0;
    let frame = 0;
    let lastX = track.scrollLeft;
    let lastY = window.scrollY;

    const tick = () => {
      // A damped spring back to rest.
      velocity += -swing * 0.08;
      velocity *= 0.86;
      swing += velocity;
      section.style.setProperty('--swing', swing.toFixed(2));
      if (Math.abs(swing) < 0.02 && Math.abs(velocity) < 0.02) {
        section.style.setProperty('--swing', '0');
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    const push = (delta: number) => {
      velocity += Math.max(-1.6, Math.min(1.6, delta * 0.04));
      swing = Math.max(-7, Math.min(7, swing));
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onTrack = () => {
      push(lastX - track.scrollLeft);
      lastX = track.scrollLeft;
    };
    const onPage = () => {
      push((window.scrollY - lastY) * 0.5);
      lastY = window.scrollY;
    };

    track.addEventListener('scroll', onTrack, { passive: true });
    window.addEventListener('scroll', onPage, { passive: true });
    return () => {
      track.removeEventListener('scroll', onTrack);
      window.removeEventListener('scroll', onPage);
      cancelAnimationFrame(frame);
    };
  }, [list.length]);

  const go = (step: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = track.children[Math.min(Math.max(current + step, 0), list.length - 1)] as HTMLElement | undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
  };

  const onKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    }
  };

  const button =
    'inline-flex h-12 w-12 items-center justify-center rounded-md border-2 border-white/30 text-white transition-colors hover:border-tray hover:text-tray disabled:opacity-40 disabled:hover:border-white/30';

  return (
    <section ref={sectionRef} id="portfolio" className="scroll-mt-20 border-t border-white/10 bg-brand py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RoomHeading
          tone="tray"
          title={t('Karya', 'Work')}
          sub={t(
            'Tiap karya dijepit di tali seperti cetakan foto yang dijemur. Geser ke samping, atau pakai tombol panah.',
            'Each project is pegged to the line like a print left to dry. Swipe sideways, or use the arrow buttons.',
          )}
          aside={
            list.length > 1 && (
              <div className="flex items-center gap-3">
                <span className="text-sm tabular-nums text-brand-soft" aria-live="polite">
                  {current + 1} / {list.length}
                </span>
                <button type="button" onClick={() => go(-1)} disabled={current === 0} aria-label={t('Karya sebelumnya', 'Previous project')} className={button}>
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  disabled={current >= list.length - 1}
                  aria-label={t('Karya berikutnya', 'Next project')}
                  className={button}
                >
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )
          }
        />
      </div>

      {list.length === 0 ? (
        <p className="mx-auto mt-12 max-w-6xl px-4 text-brand-soft sm:px-6">
          {isLoading ? t('Memuat karya…', 'Loading work…') : t('Belum ada karya yang dipajang.', 'No work on the wall yet.')}
        </p>
      ) : (
        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label={t('Galeri karya, pakai panah kiri dan kanan', 'Work gallery, use the left and right arrows')}
          onKeyDown={onKey}
          className="print-wall mt-12 flex snap-x snap-mandatory gap-8 overflow-x-auto px-[max(1rem,calc((100vw-72rem)/2+1.5rem))] pb-6 sm:gap-12"
        >
          {list.map((project, i) => (
            <Print key={project.id} project={project} index={i} developed={developed.has(i)} />
          ))}
        </div>
      )}

      <div className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
        <Link href="/projects" className="inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-white">
          <span className="underline decoration-tray decoration-2 underline-offset-4">{t('Semua karya', 'All work')}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
