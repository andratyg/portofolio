"use client";

import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';
import { smoothScrollTo } from '@/lib/smooth-scroll';

export const ScrollProgressButton = () => {
  const t = useT();
  const [isVisible, setIsVisible] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(false);
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const circumference = 2 * Math.PI * 20;

  const scrollToTop = () => {
    smoothScrollTo(0, { duration: 1.05 });
  };

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const rawProgress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

        if (progressCircleRef.current) {
          progressCircleRef.current.style.strokeDashoffset = String(
            circumference * (1 - rawProgress)
          );
        }

        const nextVisible = scrollTop > 300;
        const nextAtBottom = rawProgress >= 0.995;
        setIsVisible((prev) => (prev !== nextVisible ? nextVisible : prev));
        setIsAtBottom((prev) => (prev !== nextAtBottom ? nextAtBottom : prev));
        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    window.addEventListener('load', handleScroll, { passive: true });

    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.removeEventListener('load', handleScroll);
    };
  }, [circumference]);

  return (
    <button
      onClick={scrollToTop}
      aria-label={t('Kembali ke atas', 'Back to top')}
      className={cn(
        'fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 h-12 w-12 rounded-full border-2 border-ink shadow-ink flex items-center justify-center',
        'transition-[opacity,transform,background-color,visibility] duration-300 ease-out active:translate-x-1 active:translate-y-1 active:shadow-none',
        isVisible ? 'opacity-100 translate-y-0' : 'invisible opacity-0 translate-y-8',
        isAtBottom ? 'bg-pop' : 'bg-sheet'
      )}
    >
      <div className="relative w-full h-full flex items-center justify-center">
        <svg
          className="absolute inset-0 transform -rotate-90 w-full h-full"
          viewBox="0 0 44 44"
        >
          <circle
            cx="22" cy="22" r="20"
            strokeWidth="3"
            className="stroke-ink/15 transition-opacity"
            style={{ opacity: isAtBottom ? 0 : 1 }}
            fill="none"
          />
          <circle
            ref={progressCircleRef}
            cx="22" cy="22" r="20"
            strokeWidth="3"
            className="stroke-brand"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            strokeLinecap="round"
          />
        </svg>

        <ArrowUp
          className={cn(
            'h-5 w-5 text-ink'
          )}
        />
      </div>
    </button>
  );
};
