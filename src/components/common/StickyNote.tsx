import React from 'react';
import { cn } from '@/lib/utils';
import { TapeStrip } from './TapeStrip';

interface StickyNoteProps {
  children: React.ReactNode;
  title?: string;
  color?: 'yellow' | 'mint' | 'peach' | 'blue';
  rotation?: number;
  className?: string;
  withTape?: boolean;
}

export const StickyNote: React.FC<StickyNoteProps> = ({
  children,
  title,
  color = 'yellow',
  rotation = 2,
  className,
  withTape = true,
}) => {
  const colorMap = {
    yellow: 'bg-[#fef08a] text-stone-900 border-yellow-300 shadow-[2px_4px_12px_rgba(202,138,4,0.18)]',
    mint: 'bg-[#bbf7d0] text-stone-900 border-emerald-300 shadow-[2px_4px_12px_rgba(22,163,74,0.18)]',
    peach: 'bg-[#fed7aa] text-stone-900 border-orange-300 shadow-[2px_4px_12px_rgba(234,88,12,0.18)]',
    blue: 'bg-[#bae6fd] text-stone-900 border-sky-300 shadow-[2px_4px_12px_rgba(2,132,199,0.18)]',
  };

  return (
    <div
      className={cn(
        "relative p-4 sm:p-5 rounded-xs transition-transform duration-300",
        "border shadow-md",
        colorMap[color],
        className
      )}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      {/* Tape strip at top center if enabled */}
      {withTape && (
        <TapeStrip position="top-center" width="w-16" className="-top-3" />
      )}

      {/* Note Header / Title */}
      {title && (
        <div className="font-mono text-xs font-black uppercase tracking-wider mb-2 border-b border-black/15 pb-1 flex items-center justify-between">
          <span>{title}</span>
          <span className="text-[10px] opacity-70">★ MEMO</span>
        </div>
      )}

      {/* Note Content */}
      <div className="font-sans text-xs sm:text-sm leading-relaxed text-stone-800">
        {children}
      </div>

      {/* Bottom dog-ear / curl corner illusion */}
      <div className="absolute bottom-0 right-0 w-4 h-4 bg-gradient-to-tl from-black/15 to-transparent pointer-events-none" />
    </div>
  );
};
