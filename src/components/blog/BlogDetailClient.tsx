"use client";

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Calendar, Check, Copy, Linkedin, MessageCircle, Twitter, User } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { BlogPost, ProfileData } from '@/lib/types';
import { FollowFeed } from '@/components/blog/FollowFeed';
import { ScrollProgress } from '@/components/navigation/ScrollProgress';
import { EnhancedBreadcrumb } from '@/components/navigation/EnhancedBreadcrumb';
import { ReadingTime } from '@/components/blog/ReadingTime';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { RelatedArticles } from '@/components/blog/RelatedArticles';
import { BackLink, PageCanvas, sheet } from '@/components/site/page';
import { inkButton, useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

interface BlogDetailClientProps {
  initialBlog: BlogPost | null;
  slug: string;
  initialProfile?: ProfileData;
}

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Small ink button on a sheet card. */
const smallButton = 'ink-box ink-press inline-flex min-h-[44px] items-center gap-1.5 bg-white px-3 font-display text-sm font-extrabold text-ink';

export function BlogDetailClient({ initialBlog, slug, initialProfile }: BlogDetailClientProps) {
  const { language, t } = useLanguage();
  const tt = useT();
  const { blogs, profile: storeProfile, isLoading: storeLoading } = useProjectStore();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<number | null>(null);

  const profile = storeProfile && storeProfile.name ? storeProfile : initialProfile || storeProfile;

  const blog = useMemo(() => {
    if (blogs && blogs.length > 0) {
      const found = blogs.find((b) => b.slug === slug || b.id === slug);
      if (found) return found;
    }
    return initialBlog;
  }, [blogs, slug, initialBlog]);

  const title = language === 'id' ? blog?.titleId || blog?.titleEn : blog?.titleEn || blog?.titleId;
  const summary = language === 'id' ? blog?.summaryId || blog?.summaryEn : blog?.summaryEn || blog?.summaryId;
  const content = language === 'id' ? blog?.contentId || blog?.contentEn : blog?.contentEn || blog?.contentId;
  const formattedDate = new Date(blog?.publishedAt || Date.now()).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    // Not the visitor's own time zone: the first render has to match the server's HTML.
    timeZone: 'Asia/Jakarta',
  });
  const role = (language === 'id' ? profile.roleId : profile.roleEn) || tt('Siswa PPLG, SMK Wikrama Bogor', 'PPLG student, SMK Wikrama Bogor');

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast({
      title: tt('Tautan disalin', 'Link copied'),
      description: tt('Tautan artikel sudah ada di papan klip.', 'The article link is on your clipboard.'),
    });
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyCode = (codeText: string, idx: number) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeIdx(idx);
    setTimeout(() => setCopiedCodeIdx(null), 2000);
  };

  if (!blog && !storeLoading) {
    return (
      <PageCanvas>
        <div className="mx-auto max-w-md px-4">
          <div className={cn(sheet, 'p-8 text-center')}>
            <BookOpen className="mx-auto h-8 w-8 text-brand" aria-hidden="true" />
            <h1 className="mt-4 font-display text-2xl font-extrabold">{tt('Artikel tidak ditemukan', 'Article not found')}</h1>
            <p className="mt-2 text-ink-muted">
              {tt('Mungkin sudah dipindah atau dihapus.', 'It may have been moved or removed.')}
            </p>
            <Link href="/blog" className={cn(inkButton.base, inkButton.pop, 'mt-6')}>
              {t.backToBlog}
            </Link>
          </div>
        </div>
      </PageCanvas>
    );
  }

  if (!blog) {
    return (
      <PageCanvas>
        <div className="mx-auto max-w-4xl space-y-6 px-4" aria-busy="true" aria-label={tt('Memuat artikel', 'Loading the article')}>
          <div className="h-6 w-32 animate-pulse rounded bg-brand-deep" />
          <div className="h-14 w-3/4 animate-pulse rounded bg-brand-deep" />
          <div className="h-72 w-full animate-pulse rounded-lg bg-brand-deep" />
        </div>
      </PageCanvas>
    );
  }

  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://www.naraandratyaga.my.id/blog/' + slug;
  const rawContent = content || '';
  const wordCount = rawContent.split(/\s+/).filter(Boolean).length;

  return (
    <PageCanvas>
      <ScrollProgress position="top" height={3} />

      <article className="mx-auto max-w-5xl px-4 sm:px-6">
        <EnhancedBreadcrumb
          items={[
            { label: { en: 'Blog', id: 'Blog' }, href: '/blog' },
            { label: { en: title || 'Article', id: title || 'Artikel' }, href: '/blog/' + slug },
          ]}
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <BackLink href="/blog" label={t.backToBlog} />
          <button type="button" onClick={() => copyToClipboard(currentUrl)} className={smallButton}>
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? tt('Disalin', 'Copied') : tt('Salin tautan', 'Copy link')}
          </button>
        </div>

        {(blog.tags?.length || blog.featured) && (
          <ul className="mt-8 flex flex-wrap gap-2">
            {blog.featured && (
              <li className="rounded-md border-2 border-ink bg-pop px-2 py-0.5 font-code text-xs font-bold text-ink">
                {tt('pilihan', 'featured')}
              </li>
            )}
            {blog.tags?.map((tag) => (
              <li key={tag} className="rounded-md border-2 border-ink bg-sheet px-2 py-0.5 font-code text-xs font-bold text-ink">
                #{tag}
              </li>
            ))}
          </ul>
        )}

        <h1 className="enter enter-nudge mt-5 font-display text-[clamp(2.25rem,5.5vw,4rem)] font-extrabold leading-[1] tracking-[-0.04em] text-white">
          {title}
        </h1>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-y-2 border-white/20 py-5">
          <div className="flex items-center gap-3">
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-brand-soft text-ink">
              {profile.profilePictureUrl ? (
                <Image src={profile.profilePictureUrl} alt="" fill sizes="44px" className="object-cover" />
              ) : (
                <User className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <span>
              <span className="block font-display font-extrabold text-white">{blog.author || profile.name}</span>
              <span className="block text-sm text-brand-soft">{role}</span>
            </span>
          </div>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-code text-sm text-brand-soft">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {formattedDate}
            </span>
            <ReadingTime content={rawContent} />
          </p>
        </div>

        {blog.coverImage && (
          <div className="ink-box relative mt-10 aspect-video overflow-hidden bg-brand-deep">
            <Image src={blog.coverImage} alt={title || ''} fill sizes="(max-width: 1024px) 100vw, 1024px" priority className="object-cover" />
          </div>
        )}

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_260px]">
          {/* The article itself, on a sheet of paper. */}
          <div className={cn(sheet, 'min-w-0 p-6 text-lg leading-relaxed sm:p-10')}>
            {summary && <p className="mb-8 border-l-4 border-brand pl-4 text-xl font-semibold text-ink">{summary}</p>}

            <div className="space-y-5">
              {rawContent.split('\n\n').map((paragraph, index) => {
                const trimmed = paragraph.trim();
                if (!trimmed) return null;

                if (trimmed.startsWith('### ')) {
                  const text = trimmed.replace('### ', '');
                  return (
                    <h4 key={index} id={slugify(text)} className="scroll-mt-28 pt-4 font-display text-xl font-extrabold">
                      {text}
                    </h4>
                  );
                }
                if (trimmed.startsWith('## ')) {
                  const text = trimmed.replace('## ', '');
                  return (
                    <h3 key={index} id={slugify(text)} className="scroll-mt-28 border-b-2 border-line pb-2 pt-6 font-display text-2xl font-extrabold">
                      {text}
                    </h3>
                  );
                }
                if (trimmed.startsWith('# ')) {
                  const text = trimmed.replace('# ', '');
                  return (
                    <h2 key={index} id={slugify(text)} className="scroll-mt-28 pt-8 font-display text-3xl font-extrabold tracking-[-0.03em]">
                      {text}
                    </h2>
                  );
                }

                // Fenced code block with a copy button.
                if (trimmed.startsWith('```') && trimmed.endsWith('```')) {
                  const firstLineBreak = trimmed.indexOf('\n');
                  const lang = trimmed.slice(3, firstLineBreak > 0 ? firstLineBreak : undefined).trim();
                  const code = trimmed.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/```$/, '').trim();
                  return (
                    <div key={index} className="overflow-hidden rounded-lg border-2 border-ink bg-ink text-white">
                      <div className="flex items-center justify-between border-b border-white/15 py-1 pl-4 pr-1">
                        <span className="font-code text-xs font-bold text-pop">{lang || 'code'}</span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(code, index)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 px-3 font-code text-xs text-brand-soft hover:text-white"
                        >
                          {copiedCodeIdx === index ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                          <span aria-live="polite">{copiedCodeIdx === index ? tt('disalin', 'copied') : tt('salin', 'copy')}</span>
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-5 font-code text-sm leading-relaxed">
                        <code>{code}</code>
                      </pre>
                    </div>
                  );
                }

                if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                  const items = trimmed
                    .split('\n')
                    .map((line) => line.replace(/^[-*]\s*/, '').trim())
                    .filter(Boolean);
                  return (
                    <ul key={index} className="list-disc space-y-2 pl-6 marker:text-brand">
                      {items.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  );
                }

                return <p key={index}>{trimmed}</p>;
              })}
            </div>
          </div>

          <aside className="hidden lg:block">
            <TableOfContents html={rawContent} wordCount={wordCount} minWordCount={100} />
          </aside>
        </div>

        {/* Share */}
        <div className={cn(sheet, 'mt-10 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6')}>
          <p className="font-hand text-2xl text-brand">{tt('suka tulisannya? bagikan', 'liked it? pass it on')}</p>
          <div className="flex flex-wrap gap-2">
            <a
              href={'https://api.whatsapp.com/send?text=' + encodeURIComponent((title || '') + ' - ' + currentUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className={smallButton}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
            </a>
            <a
              href={'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(currentUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className={smallButton}
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
            </a>
            <a
              href={'https://twitter.com/intent/tweet?text=' + encodeURIComponent(title || '') + '&url=' + encodeURIComponent(currentUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className={smallButton}
            >
              <Twitter className="h-4 w-4" aria-hidden="true" /> X
            </a>
          </div>
        </div>

        {/* Author */}
        <div className={cn(sheet, 'mt-6 flex flex-col gap-5 p-6 sm:flex-row sm:items-start sm:p-8')}>
          <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-ink bg-brand-soft">
            {profile.profilePictureUrl ? (
              <Image src={profile.profilePictureUrl} alt="" fill sizes="80px" className="object-cover" />
            ) : (
              <User className="h-10 w-10 text-ink" aria-hidden="true" />
            )}
          </span>
          <div className="flex-1">
            <p className="font-code text-xs text-ink-muted">{tt('ditulis oleh', 'written by')}</p>
            <p className="font-display text-xl font-extrabold">{profile.name}</p>
            <p className="text-sm text-ink-muted">{role}</p>
            <p className="mt-3 line-clamp-3 text-ink-muted">{language === 'id' ? profile.aboutMeId : profile.aboutMeEn}</p>
          </div>
          <Link href="/contact" className={cn(inkButton.base, inkButton.brand, 'shrink-0')}>
            {tt('Hubungi saya', 'Get in touch')}
          </Link>
        </div>

        <FollowFeed className="mt-6" />

        <RelatedArticles currentArticleId={blog.id} tags={blog.tags} category={blog.category} candidates={blogs} maxItems={3} layout="grid" />
      </article>
    </PageCanvas>
  );
}

export default BlogDetailClient;
