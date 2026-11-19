"use client";

import React from "react";
import { Clock } from "lucide-react";
import { useReadingTime } from "@/hooks/use-reading-time";
import { useLanguage } from "@/components/providers/LanguageContext";
import { translations } from "@/lib/translations";
import { cn } from "@/lib/utils";

export interface ReadingTimeProps {
  content: string;
  wpm?: number;
  showIcon?: boolean;
  className?: string;
}

export function ReadingTime({
  content,
  wpm = 200,
  showIcon = true,
  className,
}: ReadingTimeProps) {
  const { minutes } = useReadingTime(content, wpm);
  const { language } = useLanguage();
  const label = translations[language]?.readingTime ?? "min read";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs text-muted-foreground font-mono",
        className
      )}
    >
      {showIcon && <Clock className="h-3.5 w-3.5" aria-hidden="true" />}
      <span>
        {minutes} {label}
      </span>
    </span>
  );
}

export default ReadingTime;
