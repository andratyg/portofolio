"use client";
import { jsonLdHtml } from '@/lib/json-ld';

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
    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-brand-soft/70" aria-hidden="true" />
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
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />
      <nav aria-label="breadcrumb" className={cn("font-code text-sm", className)}>
        <ol className="flex flex-wrap items-center gap-1.5 text-brand-soft">
          {visibleItems.map((item, index) => {
            const isLast = index === visibleItems.length - 1;

            if ((item as unknown as { isEllipsis?: boolean }).isEllipsis) {
              return (
                <li key="ellipsis" className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded text-brand-soft hover:text-white"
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
                    className="max-w-[200px] truncate text-white sm:max-w-[360px]"
                  >
                    {item.icon && <span className="mr-1 inline-flex">{item.icon}</span>}
                    {label}
                  </span>
                ) : (
                  <>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[44px] items-center gap-1 hover:text-white"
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
