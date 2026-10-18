import React from 'react';
import { cn } from '@/lib/utils';

interface TapeStripProps {
  position?: 'top-left' | 'top-right' | 'top-center' | 'bottom-left' | 'bottom-right' | 'custom';
  rotation?: number;
  width?: string;
  className?: string;
  variant?: 'frosted' | 'kraft' | 'washi';
}

export const TapeStrip: React.FC<TapeStripProps> = ({
  position = 'top-center',
  rotation,
  width = 'w-20',
  className,
  variant = 'frosted',
}) => {
  // Default angles based on corner
  const defaultRotation =
    rotation !== undefined
      ? rotation
      : position === 'top-left'
      ? -28
      : position === 'top-right'
      ? 26
      : position === 'bottom-left'
      ? 22
      : position === 'bottom-right'
      ? -24
      : -1.5;

  const variantStyles = {
    frosted: 'bg-amber-100/60 backdrop-blur-[1px] border-t border-b border-amber-200/50 shadow-[0_2px_4px_rgba(0,0,0,0.1)]',
    kraft: 'bg-[#d2b48c]/80 border-t border-b border-[#a88a62] shadow-[0_2px_4px_rgba(0,0,0,0.15)]',
    washi: 'bg-stone-200/70 border-t border-b border-stone-300 shadow-[0_2px_4px_rgba(0,0,0,0.08)]',
  };

  return (
    <div
      className={cn(
        "absolute pointer-events-none select-none z-20 h-5 sm:h-6",
        width,
        position === 'top-left' && "-top-2.5 -left-3 sm:-top-3 sm:-left-4",
        position === 'top-right' && "-top-2.5 -right-3 sm:-top-3 sm:-right-4",
        position === 'top-center' && "-top-3 left-1/2 -translate-x-1/2",
        position === 'bottom-left' && "-bottom-2.5 -left-3 sm:-bottom-3 sm:-left-4",
        position === 'bottom-right' && "-bottom-2.5 -right-3 sm:-bottom-3 sm:-right-4",
        variantStyles[variant],
        className
      )}
      style={{
        transform: `rotate(${defaultRotation}deg)`,
        clipPath: 'polygon(0% 12%, 4% 0%, 96% 0%, 100% 12%, 97% 88%, 94% 100%, 6% 100%, 0% 88%)',
      }}
      aria-hidden="true"
    >
      {/* Tape texture subtle grain line */}
      <div className="w-full h-full bg-[repeating-linear-gradient(90deg,transparent,transparent_2px,rgba(255,255,255,0.2)_3px)] opacity-50" />
    </div>
  );
};
