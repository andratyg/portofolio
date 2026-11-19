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
        "rounded-2xl border border-border/40 bg-card/40 p-4 backdrop-blur-sm",
        "sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto",
        className
      )}
    >
      <div className="flex items-center gap-2 mb-3 text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">
        <List className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <ul className="space-y-1.5 text-xs font-sans">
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
                  "block py-1 transition-colors duration-150 line-clamp-1",
                  isActive
                    ? "font-semibold text-primary"
                    : "text-muted-foreground hover:text-foreground"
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
