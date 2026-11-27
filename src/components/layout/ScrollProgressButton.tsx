"use client";

import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { smoothScrollTo } from '@/lib/smooth-scroll';

export const ScrollProgressButton = () => {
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
      aria-label="Scroll to top"
      className={cn(
        'fixed bottom-4 right-4 sm:bottom-8 sm:right-8 z-50 w-12 h-12 sm:w-16 sm:h-16 rounded-full shadow-lg border-border/10 flex items-center justify-center',
        'hover:scale-110 active:scale-95',
        'transition-[opacity,transform,background-color] duration-300 ease-out',
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none',
        {
          'bg-primary': isAtBottom,
          'bg-card/80 backdrop-blur-sm border': !isAtBottom,
        }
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
            className="stroke-border/30 transition-opacity"
            style={{ opacity: isAtBottom ? 0 : 1 }}
            fill="none"
          />
          <circle
            ref={progressCircleRef}
            cx="22" cy="22" r="20"
            strokeWidth="3"
            className="stroke-primary"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            strokeLinecap="round"
          />
        </svg>

        <ArrowUp
          className={cn(
            'h-5 w-5 sm:h-8 sm:w-8 transition-colors duration-300',
            {
              'text-white': isAtBottom,
              'text-primary': !isAtBottom,
            }
          )}
        />
      </div>
    </button>
  );
};
