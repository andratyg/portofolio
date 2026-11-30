"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AlertCircle, ArrowRight, CheckCircle2, ExternalLink, ImageIcon, Monitor, X, ZoomIn } from 'lucide-react';
import { Project } from '@/lib/types';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Breadcrumbs } from '@/components/ui/Breadcrumb';
import { BackLink, PageCanvas, sheet } from '@/components/site/page';
import { inkButton, useT } from '@/components/site/ui';
import { ZoomLink } from '@/components/site/zoom-link';
import { cn } from '@/lib/utils';

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
    </svg>
  );
}

interface ProjectDetailClientProps {
  project: Project;
  otherProjects: Project[];
}

export function ProjectDetailClient({ project, otherProjects }: ProjectDetailClientProps) {
  const { language, t } = useLanguage();
  const tt = useT();

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [demoMode, setDemoMode] = useState<'image' | 'embed'>('image');
  const [iframeLoaded, setIframeLoaded] = useState(false);

  // Lock page scroll and close on Escape while the lightbox is open.
  useEffect(() => {
    if (!lightboxOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen]);

  const title =
    language === 'id' ? project.titleId || project.titleEn || 'Proyek' : project.titleEn || project.titleId || 'Project';
  const description =
    language === 'id' ? project.shortDescriptionId || project.shortDescriptionEn || '' : project.shortDescriptionEn || project.shortDescriptionId || '';
  const problem = language === 'id' ? project.problemId || project.problemEn : project.problemEn || project.problemId;
  const solution = language === 'id' ? project.solutionId || project.solutionEn : project.solutionEn || project.solutionId;

  const hasDemoUrl = typeof project.demoUrl === 'string' && project.demoUrl.trim().startsWith('http');
  const src = project.imageUrl;
  const segment = (active: boolean) =>
    cn(
      'inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-3 font-display text-sm font-extrabold',
      active ? 'bg-pop text-ink' : 'text-brand-soft hover:text-white',
    );

  return (
    <PageCanvas>
      <article className="mx-auto max-w-5xl px-4 sm:px-6">
        <Breadcrumbs items={[{ label: tt('Karya', 'Work'), href: '/projects' }, { label: title }]} />
        <BackLink href="/projects" label={tt('Semua karya', 'All work')} className="mt-2" />

        <ul className="mt-8 flex flex-wrap gap-2">
          <li className="rounded-md border-2 border-ink bg-sheet px-2 py-0.5 font-code text-xs font-bold text-ink">{project.type}</li>
          {project.featured && (
            <li className="rounded-md border-2 border-ink bg-pop px-2 py-0.5 font-code text-xs font-bold text-ink">{tt('unggulan', 'featured')}</li>
          )}
        </ul>

        <h1 className="enter enter-nudge mt-5 font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-white">
          {title}
        </h1>
        {description && <p className="mt-6 max-w-3xl text-lg leading-relaxed text-brand-soft sm:text-xl">{description}</p>}

        {/* The project's picture, or its live demo, in an ink frame. */}
        <div className="mt-10 overflow-hidden rounded-lg border-2 border-ink bg-ink shadow-ink-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1.5">
            {hasDemoUrl ? (
              <div role="group" aria-label={tt('Tampilan', 'View')} className="flex gap-1">
                <button type="button" aria-pressed={demoMode === 'image'} onClick={() => setDemoMode('image')} className={segment(demoMode === 'image')}>
                  <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  {t.preview}
                </button>
                <button
                  type="button"
                  aria-pressed={demoMode === 'embed'}
                  onClick={() => {
                    setDemoMode('embed');
                    setIframeLoaded(false);
                  }}
                  className={segment(demoMode === 'embed')}
                >
                  <Monitor className="h-4 w-4" aria-hidden="true" />
                  {t.liveDemo}
                </button>
              </div>
            ) : (
              <span className="px-2 font-code text-xs text-brand-soft">{tt('tangkapan layar', 'screenshot')}</span>
            )}
            {demoMode === 'image' && src && (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label={t.zoomImage}
                className="inline-flex h-11 w-11 items-center justify-center rounded-md text-brand-soft hover:text-white"
              >
                <ZoomIn className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="relative aspect-[16/9] bg-brand-deep">
            {demoMode === 'image' || !hasDemoUrl ? (
              src ? (
                <Image src={src} alt={title} fill priority sizes="(max-width: 1024px) 95vw, 1000px" className="object-cover object-top" />
              ) : (
                <span className="absolute inset-0 grid place-items-center font-display text-7xl font-extrabold text-white/40">{title.slice(0, 2)}</span>
              )
            ) : (
              <>
                {!iframeLoaded && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-brand-deep p-6 text-center text-white">
                    <span className="h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />
                    <p className="font-code text-sm text-brand-soft">{t.loadingDemo}</p>
                    <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-white underline">
                      {t.openInNewTab} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                )}
                <iframe
                  src={project.demoUrl}
                  title={'Demo: ' + title}
                  className="h-full w-full border-0 bg-white"
                  onLoad={() => setIframeLoaded(true)}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
              </>
            )}
          </div>
        </div>

        {(hasDemoUrl || project.githubUrl) && (
          <div className="mt-6 flex flex-wrap gap-4">
            {hasDemoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className={cn(inkButton.base, inkButton.pop)}>
                {t.visitLiveDemo}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={cn(inkButton.base, inkButton.sheet)}>
                <GitHubIcon className="h-4 w-4" />
                {t.sourceCode}
              </a>
            )}
          </div>
        )}

        {/* Problem and solution */}
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <section className={cn(sheet, 'p-6 sm:p-8')}>
            <span className="flex h-11 w-11 items-center justify-center rounded-md border-2 border-ink bg-pop" aria-hidden="true">
              <AlertCircle className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-extrabold">{t.technicalChallengeProblems}</h2>
            <p className="mt-3 leading-relaxed text-ink-muted">{problem || t.challengeFallback}</p>
          </section>
          <section className={cn(sheet, 'p-6 sm:p-8')}>
            <span className="flex h-11 w-11 items-center justify-center rounded-md border-2 border-ink bg-brand text-white" aria-hidden="true">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-extrabold">{t.solutionArchitecture}</h2>
            <p className="mt-3 leading-relaxed text-ink-muted">{solution || t.solutionFallback}</p>
          </section>
        </div>

        {/* Tools, as keycaps like on the home page */}
        {(project.technologies?.length ?? 0) > 0 && (
          <section className="mt-12">
            <h2 className="font-code text-sm text-brand-soft"># {t.systemStack}</h2>
            <p className="mt-1 text-brand-soft">{t.systemStackDesc}</p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {(project.technologies || []).map((tech) => (
                <li key={tech} className="keycap flex min-h-[48px] items-center bg-sheet px-3.5 font-display text-sm font-extrabold text-ink">
                  {tech}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Call to action */}
        <div className={cn(sheet, 'mt-14 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8')}>
          <div className="max-w-md">
            <p className="font-hand text-2xl text-brand">{tt('mau dibuatkan yang mirip?', 'want something like this?')}</p>
            <h2 className="font-display text-2xl font-extrabold">{t.interestedInSimilar}</h2>
            <p className="mt-1 text-ink-muted">{t.interestedInSimilarDesc}</p>
          </div>
          <Link href="/contact" className={cn(inkButton.base, inkButton.brand, 'shrink-0')}>
            {t.contactNow}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {otherProjects.length > 0 && (
          <section className="mt-16">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-3xl font-extrabold text-white">{t.otherProjectsTitle}</h2>
              <Link href="/projects" className="inline-flex min-h-[44px] items-center gap-1 font-display font-extrabold text-white hover:text-pop">
                <span className="ink-link">{t.viewAllProjects}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2">
              {otherProjects.map((op) => {
                const opTitle = language === 'id' ? op.titleId || op.titleEn : op.titleEn || op.titleId;
                const opDesc = language === 'id' ? op.shortDescriptionId || op.shortDescriptionEn : op.shortDescriptionEn || op.shortDescriptionId;
                return (
                  <li key={op.id}>
                    <article data-zoom-root className="group ink-box relative flex h-full overflow-hidden bg-sheet text-ink transition-[transform,box-shadow] duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-ink-lg">
                      <span data-zoom-source className="relative w-32 shrink-0 border-r-2 border-ink bg-brand-deep sm:w-40">
                        {op.imageUrl && <Image src={op.imageUrl} alt="" fill loading="lazy" sizes="160px" className="object-cover object-top" />}
                      </span>
                      <div className="flex min-w-0 flex-col p-5">
                        <p className="font-code text-xs text-ink-muted">{op.type}</p>
                        <h3 className="mt-1 line-clamp-2 font-display text-lg font-extrabold leading-snug">
                          <ZoomLink href={'/projects/' + op.id} image={op.imageUrl} className="after:absolute after:inset-0 hover:text-brand">
                            {opTitle}
                          </ZoomLink>
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{opDesc}</p>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </article>

      {lightboxOpen && src && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/90 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label={t.close}
            className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-md border-2 border-ink bg-sheet text-ink"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
          <div className="relative max-h-[88vh] w-full max-w-5xl overflow-hidden rounded-lg border-2 border-sheet" onClick={(e) => e.stopPropagation()}>
            <Image src={src} alt={title} width={1200} height={630} className="h-auto w-full object-contain" />
          </div>
        </div>
      )}
    </PageCanvas>
  );
}
