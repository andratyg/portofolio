"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { calculateRelevanceScore, type ScoredBlogPost } from "@/lib/content-utils";
import { useLanguage } from "@/components/providers/LanguageContext";
import { translations } from "@/lib/translations";
import { cn } from "@/lib/utils";

export interface RelatedArticlesProps {
  currentArticleId: string;
  tags?: string[];
  category?: string;
  candidates: ScoredBlogPost[];
  maxItems?: number;
  layout?: "grid" | "list" | "carousel";
  className?: string;
}

export function RelatedArticles({
  currentArticleId,
  tags = [],
  category = "",
  candidates,
  maxItems = 3,
  layout = "grid",
  className,
}: RelatedArticlesProps) {
  const { language } = useLanguage();

  const related = useMemo(() => {
    return candidates
      .filter((article) => article.id !== currentArticleId && article.slug)
      .map((article) => ({
        article,
        score: calculateRelevanceScore(article, tags, category),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, maxItems)
      .map((item) => item.article);
  }, [candidates, currentArticleId, tags, category, maxItems]);

  if (related.length === 0) return null;

  const title = translations[language]?.relatedArticles ?? "Related Articles";

  return (
    <section
      aria-label={title}
      className={cn("mt-16", className)}
    >
      <div className="mb-6 flex items-center gap-2">
        <BookOpen className="h-5 w-5 text-brand-soft" aria-hidden="true" />
        <h2 className="font-display text-2xl font-extrabold text-white">{title}</h2>
      </div>

      <div
        className={cn(
          "gap-4",
          layout === "grid" && "grid grid-cols-1 md:grid-cols-3",
          layout === "list" && "flex flex-col space-y-3",
          layout === "carousel" && "flex overflow-x-auto pb-4 snap-x snap-mandatory"
        )}
      >
        {related.map((post) => {
          const postTitle =
            language === "id"
              ? post.titleId || post.titleEn || ""
              : post.titleEn || post.titleId || "";
          const postExcerpt =
            language === "id"
              ? post.summaryId || post.summaryEn || ""
              : post.summaryEn || post.summaryId || "";

          return (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className={cn(
                "group ink-box relative flex flex-col justify-between bg-sheet p-5 text-ink",
                "transition-[transform,box-shadow] duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-ink-lg",
                layout === "carousel" && "min-w-[280px] snap-start"
              )}
            >
              <div className="space-y-2">
                {post.tags && post.tags.length > 0 && (
                  <span className="inline-block rounded border-2 border-ink/15 px-2 py-0.5 text-xs font-semibold">
                    #{post.tags[0]}
                  </span>
                )}
                <h3 className="line-clamp-2 font-display text-lg font-extrabold leading-snug group-hover:text-brand">
                  {postTitle}
                </h3>
                {postExcerpt && (
                  <p className="line-clamp-2 text-sm text-ink-muted">
                    {postExcerpt}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center gap-1 font-display text-sm font-extrabold text-brand">
                <span className="ink-link">{language === "id" ? "Baca Artikel" : "Read Article"}</span>
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default RelatedArticles;
