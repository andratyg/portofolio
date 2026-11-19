"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Home, ChevronRight, MoreHorizontal } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { cn } from "@/lib/utils";
import type { BreadcrumbItem } from "@/types/ui";

export interface EnhancedBreadcrumbProps {
  items: BreadcrumbItem[];
  maxItems?: number;
  showHome?: boolean;
  separator?: React.ReactNode;
  className?: string;
}

export function EnhancedBreadcrumb({
  items,
  maxItems = 4,
  showHome = true,
  separator,
  className,
}: EnhancedBreadcrumbProps) {
  const { language } = useLanguage();
  const [expanded, setExpanded] = useState(false);

  const homeItem: BreadcrumbItem = {
    label: { en: "Home", id: "Beranda" },
    href: "/",
    icon: <Home className="h-3.5 w-3.5" aria-hidden="true" />,
  };

  const allItems: BreadcrumbItem[] = showHome ? [homeItem, ...items] : items;

  // Collapse middle items if exceeds maxItems and not expanded
  const shouldCollapse = allItems.length > maxItems && !expanded;
  const visibleItems = shouldCollapse
    ? [allItems[0], { isEllipsis: true } as unknown as BreadcrumbItem, ...allItems.slice(-2)]
    : allItems;

  const defaultSeparator = (
    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" aria-hidden="true" />
  );

  // Schema.org JSON-LD
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: allItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label?.[language] ?? item.label?.en ?? "Page",
      item: item.href,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav aria-label="breadcrumb" className={cn("text-xs font-mono", className)}>
        <ol className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
          {visibleItems.map((item, index) => {
            const isLast = index === visibleItems.length - 1;

            if ((item as unknown as { isEllipsis?: boolean }).isEllipsis) {
              return (
                <li key="ellipsis" className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    className="inline-flex h-5 w-5 items-center justify-center rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Show all breadcrumb items"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </button>
                  {separator ?? defaultSeparator}
                </li>
              );
            }

            const label = item.label?.[language] ?? item.label?.en ?? "";

            return (
              <li key={`${item.href}-${index}`} className="flex items-center gap-1.5">
                {isLast ? (
                  <span
                    aria-current="page"
                    className="font-medium text-foreground truncate max-w-[200px]"
                  >
                    {item.icon && <span className="mr-1 inline-flex">{item.icon}</span>}
                    {label}
                  </span>
                ) : (
                  <>
                    <Link
                      href={item.href}
                      className="hover:text-foreground inline-flex items-center gap-1 transition-colors"
                    >
                      {item.icon}
                      <span>{label}</span>
                    </Link>
                    {separator ?? defaultSeparator}
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

export default EnhancedBreadcrumb;
