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
      className={cn("mt-16 border-t border-border/40 pt-12", className)}
    >
      <div className="flex items-center gap-2 mb-6">
        <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
        <h3 className="text-lg font-bold tracking-tight text-foreground">{title}</h3>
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
                "group relative flex flex-col justify-between rounded-xl border border-border/40 bg-card/60 p-5",
                "backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md",
                layout === "carousel" && "min-w-[280px] snap-start"
              )}
            >
              <div className="space-y-2">
                {post.tags && post.tags.length > 0 && (
                  <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-mono font-medium text-primary">
                    {post.tags[0]}
                  </span>
                )}
                <h4 className="text-sm font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                  {postTitle}
                </h4>
                {postExcerpt && (
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {postExcerpt}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center gap-1 text-xs font-mono text-primary group-hover:underline">
                <span>{language === "id" ? "Baca Artikel" : "Read Article"}</span>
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
