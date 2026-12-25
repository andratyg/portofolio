"use client";

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, BookOpen, Calendar, Clock, Search, X } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { FollowFeed } from '@/components/blog/FollowFeed';
import { Chip, PageCanvas, PageHeader, Pager, field, sheet } from '@/components/site/page';
import { Reveal } from '@/components/site/ui';
import { cn } from '@/lib/utils';
import { BlogPost } from '@/lib/types';

interface BlogListClientProps {
  initialBlogs?: BlogPost[];
}

const BLOGS_PER_PAGE = 6;

export function BlogListClient({ initialBlogs = [] }: BlogListClientProps) {
  const { language, t } = useLanguage();
  const { blogs: storeBlogs, isLoading: storeLoading } = useProjectStore();

  // Use the store once it has data, otherwise the server-rendered list.
  const blogs = storeBlogs.length > 0 ? storeBlogs : initialBlogs;
  const isLoading = storeLoading && blogs.length === 0;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    blogs.forEach((b) => {
      if (Array.isArray(b.tags)) {
        b.tags.forEach((tag) => {
          if (tag && tag.trim()) set.add(tag.trim());
        });
      }
    });
    return Array.from(set);
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    return blogs
      .filter((b) => {
        const title = language === 'id' ? b.titleId || b.titleEn : b.titleEn || b.titleId;
        const summary = language === 'id' ? b.summaryId || b.summaryEn : b.summaryEn || b.summaryId;
        const content = language === 'id' ? b.contentId || b.contentEn : b.contentEn || b.contentId;
        const query = searchQuery.toLowerCase().trim();

        const matchesSearch =
          !query ||
          title.toLowerCase().includes(query) ||
          summary.toLowerCase().includes(query) ||
          content.toLowerCase().includes(query) ||
          (Array.isArray(b.tags) && b.tags.some((tag) => tag.toLowerCase().includes(query)));

        const matchesTag = selectedTag === 'all' || (Array.isArray(b.tags) && b.tags.includes(selectedTag));

        return matchesSearch && matchesTag;
      })
      .sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime());
  }, [blogs, language, searchQuery, selectedTag]);

  const filtering = Boolean(searchQuery) || selectedTag !== 'all';

  const featuredBlog = useMemo(() => {
    if (filtering) return null;
    return blogs.find((b) => b.featured) || (blogs.length > 0 ? blogs[0] : null);
  }, [blogs, filtering]);

  const regularBlogs = useMemo(() => {
    if (!featuredBlog || filtering) return filteredBlogs;
    return filteredBlogs.filter((b) => b.id !== featuredBlog.id);
  }, [filteredBlogs, featuredBlog, filtering]);

  // A new search or topic starts from the first page.
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedTag]);

  const totalPages = Math.ceil(regularBlogs.length / BLOGS_PER_PAGE);
  const validCurrentPage = Math.max(1, Math.min(currentPage, totalPages || 1));
  const startIndex = (validCurrentPage - 1) * BLOGS_PER_PAGE;
  const endIndex = Math.min(startIndex + BLOGS_PER_PAGE, regularBlogs.length);
  const paginatedBlogs = regularBlogs.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    document.getElementById('blog-list-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const dateOf = (value?: string) =>
    new Date(value || Date.now()).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      // Not the visitor's own time zone: the first render has to match the server's HTML.
      timeZone: 'Asia/Jakarta',
    });
  const titleOf = (b: BlogPost) => (language === 'id' ? b.titleId || b.titleEn : b.titleEn || b.titleId);
  const summaryOf = (b: BlogPost) => (language === 'id' ? b.summaryId || b.summaryEn : b.summaryEn || b.summaryId);
  const hrefOf = (b: BlogPost) => '/blog/' + b.slug;

  return (
    <PageCanvas>
      <PageHeader
        number="06"
        label="Blog"
        title={t.blogTitle}
        note={language === 'id' ? 'catatan dari meja ngoding' : 'notes from the coding desk'}
      >
        <p className="mt-6 max-w-2xl text-lg text-brand-soft">{t.blogSubtitle}</p>
      </PageHeader>

      <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
        {/* Search and topic filter */}
        <div className="space-y-5">
          <label className="relative block max-w-2xl">
            <span className="sr-only">{t.searchBlogPlaceholder}</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchBlogPlaceholder}
              className={cn(field, 'min-h-[52px] pl-12 pr-12 shadow-ink')}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={language === 'id' ? 'Hapus pencarian' : 'Clear search'}
                className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-ink-muted hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </label>

          {allTags.length > 0 && (
            <div role="group" aria-label={language === 'id' ? 'Saring topik' : 'Filter by topic'} className="flex flex-wrap gap-2">
              <Chip selected={selectedTag === 'all'} onClick={() => setSelectedTag('all')}>
                {language === 'id' ? 'Semua' : 'All'}
                <span className="tabular-nums text-ink-muted">{blogs.length}</span>
              </Chip>
              {allTags.map((tag) => (
                <Chip key={tag} selected={selectedTag === tag} onClick={() => setSelectedTag(tag)}>
                  #{tag}
                </Chip>
              ))}
            </div>
          )}
        </div>

        <div className="mt-12">
          {isLoading ? (
            <div
              className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
              aria-label={language === 'id' ? 'Memuat artikel' : 'Loading articles'}
            >
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-lg border-2 border-white/30 bg-brand-deep" />
              ))}
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className={cn(sheet, 'mx-auto max-w-md p-8 text-center')}>
              <BookOpen className="mx-auto h-8 w-8 text-brand" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl font-extrabold">
                {filtering ? t.noBlogFound : language === 'id' ? 'Belum ada tulisan' : 'No articles yet'}
              </h2>
              <p className="mt-2 text-ink-muted">
                {filtering
                  ? t.noBlogFoundHint
                  : language === 'id'
                    ? 'Tulisan pertama sedang disiapkan.'
                    : 'The first article is on its way.'}
              </p>
              {filtering && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedTag('all');
                  }}
                  className="ink-box ink-press mt-6 inline-flex min-h-[48px] items-center bg-pop px-5 font-display font-extrabold text-ink"
                >
                  {language === 'id' ? 'Hapus saringan' : 'Clear filters'}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-12">
              {/* The featured article gets a wide card. */}
              {featuredBlog && (
                <article className="group ink-box grid overflow-hidden bg-sheet text-ink lg:grid-cols-12">
                  <Link
                    href={hrefOf(featuredBlog)}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative block aspect-video border-b-2 border-ink bg-brand-deep lg:col-span-6 lg:aspect-auto lg:min-h-[340px] lg:border-b-0 lg:border-r-2"
                  >
                    {featuredBlog.coverImage ? (
                      <Image
                        src={featuredBlog.coverImage}
                        alt=""
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <BookOpen className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 text-white/40" />
                    )}
                    <span className="absolute left-3 top-3 rounded-md border-2 border-ink bg-pop px-2 py-0.5 font-code text-xs font-bold text-ink">
                      {language === 'id' ? 'pilihan' : 'featured'}
                    </span>
                  </Link>
                  <div className="flex flex-col p-6 sm:p-10 lg:col-span-6">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-code text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {dateOf(featuredBlog.publishedAt)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {featuredBlog.readingTime || '3 min'}
                      </span>
                    </p>
                    <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
                      <Link href={hrefOf(featuredBlog)} className="hover:text-brand">
                        {titleOf(featuredBlog)}
                      </Link>
                    </h2>
                    <p className="mt-4 line-clamp-3 text-lg text-ink-muted">{summaryOf(featuredBlog)}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
                      <ul className="flex flex-wrap gap-1.5">
                        {featuredBlog.tags?.slice(0, 3).map((tag) => (
                          <li key={tag} className="rounded border-2 border-ink/15 px-2 py-0.5 text-xs font-semibold">
                            #{tag}
                          </li>
                        ))}
                      </ul>
                      <Link href={hrefOf(featuredBlog)} className="inline-flex min-h-[44px] items-center gap-1.5 font-display font-extrabold text-brand">
                        <span className="ink-link">{t.readArticle}</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              <div id="blog-list-top" className="scroll-mt-28" />

              {regularBlogs.length > 0 && (
                <div className="space-y-8">
                  {featuredBlog && !filtering && (
                    <h2 className="font-code text-sm text-brand-soft"># {language === 'id' ? 'tulisan lainnya' : 'more articles'}</h2>
                  )}

                  <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {paginatedBlogs.map((b, i) => (
                      <Reveal as="li" key={b.id} delay={(i % 3) * 0.05}>
                        <article className="group ink-box flex h-full flex-col overflow-hidden bg-sheet text-ink transition-[transform,box-shadow] duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-ink-lg">
                          <Link href={hrefOf(b)} tabIndex={-1} aria-hidden="true" className="relative block aspect-[16/10] border-b-2 border-ink bg-brand-deep">
                            {b.coverImage ? (
                              <Image
                                src={b.coverImage}
                                alt=""
                                fill
                                loading="lazy"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                className="object-cover"
                              />
                            ) : (
                              <BookOpen className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-white/40" />
                            )}
                          </Link>
                          <div className="flex flex-1 flex-col p-5 sm:p-6">
                            <p className="font-code text-xs text-ink-muted">
                              {dateOf(b.publishedAt)} · {b.readingTime || '3 min'}
                            </p>
                            <h3 className="mt-2 line-clamp-2 font-display text-xl font-extrabold leading-snug">
                              <Link href={hrefOf(b)} className="hover:text-brand">
                                {titleOf(b)}
                              </Link>
                            </h3>
                            <p className="mt-2 line-clamp-3 text-ink-muted">{summaryOf(b)}</p>
                            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                              <ul className="flex flex-wrap gap-1.5">
                                {b.tags?.slice(0, 2).map((tag) => (
                                  <li key={tag} className="rounded border-2 border-ink/15 px-2 py-0.5 text-xs font-semibold">
                                    #{tag}
                                  </li>
                                ))}
                              </ul>
                              <Link href={hrefOf(b)} className="inline-flex min-h-[44px] items-center gap-1 font-display font-extrabold text-brand">
                                <span className="ink-link">{t.readArticle}</span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                <span className="sr-only">: {titleOf(b)}</span>
                              </Link>
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    ))}
                  </ul>

                  {totalPages > 1 && (
                    <div className="space-y-3 text-center">
                      <Pager page={validCurrentPage} pages={totalPages} onChange={handlePageChange} />
                      <p className="font-code text-sm text-brand-soft">
                        {language === 'id'
                          ? `${startIndex + 1} sampai ${endIndex} dari ${regularBlogs.length} tulisan`
                          : `${startIndex + 1} to ${endIndex} of ${regularBlogs.length} articles`}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <FollowFeed className="mt-16" />
        </div>
      </div>
    </PageCanvas>
  );
}
