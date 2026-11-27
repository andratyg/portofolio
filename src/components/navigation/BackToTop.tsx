"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/components/providers/LanguageContext";
import { smoothScrollTo } from "@/lib/smooth-scroll";
import { cn } from "@/lib/utils";

export interface BackToTopProps {
  threshold?: number;
  position?: "bottom-right" | "bottom-left" | "bottom-center";
  smooth?: boolean;
  icon?: React.ReactNode;
  label?: { id: string; en: string };
  className?: string;
}

export function BackToTop({
  threshold = 300,
  position = "bottom-right",
  smooth = true,
  icon,
  label = { en: "Back to top", id: "Kembali ke atas" },
  className,
}: BackToTopProps) {
  const { language } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    const checkVisibility = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const next = window.scrollY > threshold;
        setIsVisible((prev) => (prev !== next ? next : prev));
        ticking = false;
      });
    };

    checkVisibility();
    window.addEventListener("scroll", checkVisibility, { passive: true });
    return () => window.removeEventListener("scroll", checkVisibility);
  }, [threshold]);

  const scrollToTop = () => {
    smoothScrollTo(0, { duration: smooth ? 1.05 : 0, immediate: !smooth });
  };

  const resolvedLabel = label[language] ?? label.en;

  const positionClasses = {
    "bottom-right": "bottom-6 right-6",
    "bottom-left": "bottom-6 left-6",
    "bottom-center": "bottom-6 left-1/2 -translate-x-1/2",
  }[position];

  return (
    <AnimatePresence>
      {isVisible && (
        <m.button
          type="button"
          onClick={scrollToTop}
          aria-label={resolvedLabel}
          title={resolvedLabel}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "fixed z-40 flex h-10 w-10 items-center justify-center rounded-full",
            "border border-border/40 bg-card/80 text-foreground shadow-lg backdrop-blur-md",
            "hover:bg-primary hover:text-primary-foreground hover:scale-105 active:scale-95",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
            "transition-colors duration-200",
            positionClasses,
            className
          )}
        >
          {icon ?? <ArrowUp className="h-4 w-4" aria-hidden="true" />}
        </m.button>
      )}
    </AnimatePresence>
  );
}

export default BackToTop;
