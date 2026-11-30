"use client";

import React from 'react';
import { Rss } from 'lucide-react';
import { useT } from '@/components/site/ui';
import { sheet } from '@/components/site/page';
import { cn } from '@/lib/utils';

/**
 * How to hear about new articles. There is no mailing list, so this points to
 * the RSS feed (/feed.xml), which every feed reader can follow.
 */
export function FollowFeed({ className }: { className?: string }) {
  const t = useT();
  return (
    <aside className={cn(sheet, 'flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8', className)}>
      <div className="max-w-xl">
        <p className="font-hand text-2xl text-brand">{t('mau dikabari tulisan baru?', 'want to hear about new posts?')}</p>
        <p className="mt-1 text-ink-muted">
          {t(
            'Ikuti lewat RSS. Tempel alamatnya di aplikasi pembaca feed seperti Feedly atau Inoreader.',
            'Follow the RSS feed. Paste its address into a feed reader such as Feedly or Inoreader.',
          )}
        </p>
      </div>
      <a
        href="/feed.xml"
        className="ink-box ink-press inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 bg-pop px-5 font-display font-extrabold text-ink"
      >
        <Rss className="h-5 w-5" aria-hidden="true" />
        {t('Buka feed RSS', 'Open the RSS feed')}
      </a>
    </aside>
  );
}
