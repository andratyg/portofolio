import React from 'react';
import { cn } from '@/lib/utils';

interface BinderHolesProps {
  count?: number;
  orientation?: 'vertical' | 'horizontal';
  side?: 'left' | 'right' | 'top' | 'bottom';
  className?: string;
  withReinforcement?: boolean;
}

export const BinderHoles: React.FC<BinderHolesProps> = ({
  count = 3,
  orientation = 'vertical',
  side = 'left',
  className,
  withReinforcement = true,
}) => {
  const holes = Array.from({ length: count }, (_, i) => i);

  return (
    <div
      className={cn(
        "pointer-events-none select-none z-10 flex justify-between",
        orientation === 'vertical' ? "flex-col h-full py-8" : "flex-row w-full px-8",
        side === 'left' && "absolute left-2.5 top-0 bottom-0",
        side === 'right' && "absolute right-2.5 top-0 bottom-0",
        side === 'top' && "absolute top-2.5 left-0 right-0",
        side === 'bottom' && "absolute bottom-2.5 left-0 right-0",
        className
      )}
      aria-hidden="true"
    >
      {holes.map((i) => (
        <div
          key={i}
          className={cn(
            "relative flex items-center justify-center",
            withReinforcement
              ? "w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-amber-100/40 border border-stone-400/50 shadow-[0_1px_1px_rgba(255,255,255,0.6)]"
              : "w-3 h-3 sm:w-3.5 sm:h-3.5"
          )}
        >
          {/* Punched hole cutout with depth shadow */}
          <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#3d3229]/80 shadow-[inset_0_2px_3px_rgba(0,0,0,0.7),0_1px_0.5px_rgba(255,255,255,0.7)]" />
        </div>
      ))}
    </div>
  );
};
