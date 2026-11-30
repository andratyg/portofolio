"use client";

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { useT } from '@/components/site/ui';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

/** Breadcrumb trail on the blue canvas. */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  const t = useT();
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex items-center">
      <ol className="flex flex-wrap items-center gap-1.5 font-code text-sm text-brand-soft">
        <li className="flex items-center gap-1">
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-1 hover:text-white"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only sm:inline-block">{t('Beranda', 'Home')}</span>
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-brand-soft/70" aria-hidden="true" />
              {isLast || !item.href ? (
                <span aria-current="page" className="max-w-[200px] truncate text-white sm:max-w-[350px]">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="inline-flex min-h-[44px] max-w-[150px] items-center truncate hover:text-white sm:max-w-[200px]"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
