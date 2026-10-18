import React from 'react';
import { cn } from '@/lib/utils';

interface StampBadgeProps {
  text: string;
  subtext?: string;
  variant?: 'red' | 'blue' | 'green' | 'amber' | 'black';
  rotation?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StampBadge: React.FC<StampBadgeProps> = ({
  text,
  subtext,
  variant = 'red',
  rotation = -8,
  size = 'md',
  className,
}) => {
  const variantStyles = {
    red: 'border-red-700/80 text-red-700 bg-red-900/[0.04]',
    blue: 'border-blue-800/80 text-blue-800 bg-blue-900/[0.04]',
    green: 'border-emerald-800/80 text-emerald-800 bg-emerald-900/[0.04]',
    amber: 'border-amber-700/80 text-amber-800 bg-amber-900/[0.04]',
    black: 'border-stone-800/80 text-stone-900 bg-stone-950/[0.04]',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[10px] tracking-widest border',
    md: 'px-3 py-1 text-xs tracking-[0.2em] border-2',
    lg: 'px-4 py-1.5 text-sm tracking-[0.25em] border-[2.5px]',
  };

  return (
    <div
      className={cn(
        "inline-flex flex-col items-center justify-center font-mono font-black uppercase select-none pointer-events-none transition-transform duration-300",
        "relative rounded-xs shadow-[0_1px_3px_rgba(0,0,0,0.08)]",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      style={{
        transform: `rotate(${rotation}deg)`,
      }}
    >
      {/* Distressed inner dashed outline */}
      <span className="relative z-10 font-black leading-none drop-shadow-[0_1px_1px_rgba(255,255,255,0.7)]">
        {text}
      </span>
      {subtext && (
        <span className="text-[9px] tracking-wider opacity-85 font-semibold mt-0.5">
          {subtext}
        </span>
      )}
      {/* Ink speckle overlay effect */}
      <div className="absolute inset-0 border border-current opacity-40 -m-[3px] pointer-events-none rounded-xs" />
    </div>
  );
};
