"use client";

import React from "react";
import { X, RotateCcw } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/components/providers/LanguageContext";
import { translations } from "@/lib/translations";
import { cn } from "@/lib/utils";
import type { Filter } from "@/types/ui";

export interface FilterBadgesProps {
  activeFilters: Filter[];
  onRemoveFilter: (id: string) => void;
  onClearAll?: () => void;
  showClearAll?: boolean;
  className?: string;
}

export function FilterBadges({
  activeFilters,
  onRemoveFilter,
  onClearAll,
  showClearAll = true,
  className,
}: FilterBadgesProps) {
  const { language } = useLanguage();

  if (activeFilters.length === 0) return null;

  const clearLabel = translations[language]?.clearFilters ?? "Clear all filters";
  const removeLabel = translations[language]?.removeFilter ?? "Remove filter";

  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      onRemoveFilter(id);
    }
  };

  return (
    <div
      role="region"
      aria-label="Active filters"
      className={cn("flex flex-wrap items-center gap-2 py-2", className)}
    >
      <AnimatePresence mode="popLayout">
        {activeFilters.map((filter) => {
          const label = filter.label[language] ?? filter.label.en ?? filter.id;

          return (
            <m.span
              key={filter.id}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              tabIndex={0}
              onKeyDown={(e) => handleKeyDown(e, filter.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10",
                "px-3 py-1 text-xs font-mono font-medium text-primary shadow-xs backdrop-blur-sm",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                "hover:border-primary/40 transition-colors"
              )}
            >
              <span>{label}</span>
              <button
                type="button"
                onClick={() => onRemoveFilter(filter.id)}
                aria-label={`${removeLabel} ${label}`}
                className="rounded-full p-0.5 hover:bg-primary/20 text-primary transition-colors focus:outline-none"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </m.span>
          );
        })}
      </AnimatePresence>

      {showClearAll && onClearAll && activeFilters.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex items-center gap-1 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors px-2 py-1 underline-offset-4 hover:underline"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>{clearLabel}</span>
        </button>
      )}
    </div>
  );
}

export default FilterBadges;
