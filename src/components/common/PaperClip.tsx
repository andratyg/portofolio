import React from 'react';
import { cn } from '@/lib/utils';

interface PaperClipProps {
  className?: string;
  variant?: 'silver' | 'brass' | 'black';
  position?: 'top-left' | 'top-right' | 'top-center';
  size?: 'sm' | 'md' | 'lg';
  rotation?: number; // degrees
}

export const PaperClip: React.FC<PaperClipProps> = ({
  className,
  variant = 'silver',
  position = 'top-left',
  size = 'md',
  rotation,
}) => {
  // Dimension mapping
  const sizeMap = {
    sm: { w: 22, h: 48 },
    md: { w: 28, h: 62 },
    lg: { w: 34, h: 76 },
  };

  const { w, h } = sizeMap[size];

  // Default rotations based on corner
  const defaultRotation =
    rotation !== undefined
      ? rotation
      : position === 'top-left'
      ? -12
      : position === 'top-right'
      ? 14
      : 0;

  // Gradients for metallic materials
  const gradientId = `paperclip-${variant}-${size}`;

  return (
    <div
      className={cn(
        "absolute pointer-events-none select-none z-30 transition-transform duration-300 drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]",
        position === 'top-left' && "-top-3 -left-2 sm:-top-4 sm:-left-3",
        position === 'top-right' && "-top-3 -right-2 sm:-top-4 sm:-right-3",
        position === 'top-center' && "-top-5 left-1/2 -translate-x-1/2",
        className
      )}
      style={{ transform: `rotate(${defaultRotation}deg)` }}
      aria-hidden="true"
    >
      <svg
        width={w}
        height={h}
        viewBox="0 0 28 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {variant === 'silver' && (
            <linearGradient id={gradientId} x1="0" y1="0" x2="28" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#d8d8d8" />
              <stop offset="30%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#9a9a9a" />
              <stop offset="85%" stopColor="#e8e8e8" />
              <stop offset="100%" stopColor="#757575" />
            </linearGradient>
          )}
          {variant === 'brass' && (
            <linearGradient id={gradientId} x1="0" y1="0" x2="28" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#d4af37" />
              <stop offset="25%" stopColor="#fff2a8" />
              <stop offset="55%" stopColor="#a37a1f" />
              <stop offset="85%" stopColor="#ffd875" />
              <stop offset="100%" stopColor="#78550d" />
            </linearGradient>
          )}
          {variant === 'black' && (
            <linearGradient id={gradientId} x1="0" y1="0" x2="28" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2c2c2c" />
              <stop offset="50%" stopColor="#4a4a4a" />
              <stop offset="100%" stopColor="#1a1a1a" />
            </linearGradient>
          )}
          <filter id={`clip-shadow-${size}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="1.5" dy="2.5" stdDeviation="1.5" floodColor="#000000" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Paper clip wire loop path */}
        <path
          d="M9 16V47C9 52.5228 13.4772 57 19 57C24.5228 57 28 52.5228 28 47V12C28 5.37258 22.6274 0 16 0C9.37258 0 4 5.37258 4 12V49C4 56.732 10.268 63 18 63C25.732 63 32 56.732 32 49"
          transform="translate(-3, 0)"
          stroke={`url(#${gradientId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Highlight sheen line */}
        <path
          d="M7 16V47C7 51 10.5 54.5 15 54.5"
          transform="translate(-3, 0)"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
