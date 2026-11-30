"use client";

import React, { useEffect, useState, useMemo } from "react";
import { List } from "lucide-react";
import { extractHeadings } from "@/lib/content-utils";
import { useLanguage } from "@/components/providers/LanguageContext";
import { translations } from "@/lib/translations";
import { cn } from "@/lib/utils";
import type { TOCItem } from "@/types/ui";

export interface TableOfContentsProps {
  html: string;
  wordCount?: number;
  minWordCount?: number;
  className?: string;
}

export function TableOfContents({
  html,
  wordCount = 1200,
  minWordCount = 1000,
  className,
}: TableOfContentsProps) {
  const { language } = useLanguage();
  const [activeId, setActiveId] = useState<string>("");

  const headings = useMemo(() => extractHeadings(html), [html]);

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
    );

    headings.forEach((heading) => {
      const el = document.getElementById(heading.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  // Render only if wordCount >= minWordCount and headings exist
  if (wordCount < minWordCount || headings.length === 0) {
    return null;
  }

  const title = translations[language]?.tableOfContents ?? "Table of Contents";

  const handleHeadingClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      setActiveId(id);
      window.history.pushState(null, "", `#${id}`);
    }
  };

  return (
    <nav
      aria-label="Table of contents"
      className={cn(
        "ink-box bg-sheet p-4 text-ink",
        "sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto",
        className
      )}
    >
      <div className="mb-3 flex items-center gap-2 font-code text-xs text-ink-muted">
        <List className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <ul className="space-y-0.5 text-sm">
        {headings.map((item: TOCItem) => {
          const isActive = activeId === item.id;
          return (
            <li
              key={item.id}
              style={{ paddingLeft: `${(item.level - 1) * 0.75}rem` }}
            >
              <a
                href={`#${item.id}`}
                onClick={(e) => handleHeadingClick(e, item.id)}
                className={cn(
                  "line-clamp-1 block border-l-2 py-1.5 pl-2",
                  isActive
                    ? "border-brand font-semibold text-brand"
                    : "border-transparent text-ink-muted hover:text-ink"
                )}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default TableOfContents;
