import React from 'react';
import { cn } from '@/lib/utils';
import { 
  Code2, 
  Database, 
  Globe, 
  Layers, 
  Terminal, 
  Cpu, 
  Flame, 
  Sparkles,
  GitBranch,
  Palette,
  Server
} from 'lucide-react';

interface TechIconProps {
  name: string;
  className?: string;
  size?: number;
}

export const TechIcon: React.FC<TechIconProps> = ({
  name,
  className,
  size = 20,
}) => {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]/g, '');

  // Custom inline SVG icons for popular tech
  if (normalized.includes('next')) {
    return (
      <svg width={size} height={size} viewBox="0 0 180 180" fill="none" className={cn("shrink-0", className)}>
        <mask id="mask0_next" maskUnits="userSpaceOnUse" x="0" y="0" width="180" height="180" style={{ maskType: 'alpha' }}>
          <circle cx="90" cy="90" r="90" fill="black" />
        </mask>
        <g mask="url(#mask0_next)">
          <circle cx="90" cy="90" r="90" fill="black" />
          <path d="M149.508 157.52L69.142 54H54V125.97H66.1136V69.3836L139.999 164.845C143.333 162.614 146.509 160.165 149.508 157.52Z" fill="white" />
          <rect x="115" y="54" width="12" height="72" fill="white" />
        </g>
      </svg>
    );
  }

  if (normalized.includes('react')) {
    return (
      <svg width={size} height={size} viewBox="-11.5 -10.23174 23 20.46348" fill="none" className={cn("text-[#00d8ff] shrink-0", className)}>
        <circle cx="0" cy="0" r="2.05" fill="currentColor" />
        <g stroke="currentColor" strokeWidth="1" fill="none">
          <ellipse rx="11" ry="4.2" />
          <ellipse rx="11" ry="4.2" transform="rotate(60)" />
          <ellipse rx="11" ry="4.2" transform="rotate(120)" />
        </g>
      </svg>
    );
  }

  if (normalized.includes('typescript') || normalized === 'ts') {
    return (
      <span className={cn("inline-flex items-center justify-center font-mono font-bold bg-[#3178c6] text-white rounded-xs leading-none shrink-0", className)} style={{ width: size, height: size, fontSize: size * 0.55 }}>
        TS
      </span>
    );
  }

  if (normalized.includes('javascript') || normalized === 'js') {
    return (
      <span className={cn("inline-flex items-center justify-center font-mono font-bold bg-[#f7df1e] text-black rounded-xs leading-none shrink-0", className)} style={{ width: size, height: size, fontSize: size * 0.55 }}>
        JS
      </span>
    );
  }

  if (normalized.includes('tailwind')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={cn("text-[#38bdf8] shrink-0", className)}>
        <path d="M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z"/>
      </svg>
    );
  }

  if (normalized.includes('firebase')) {
    return <Flame className={cn("text-amber-500 shrink-0", className)} style={{ width: size, height: size }} />;
  }

  if (normalized.includes('node')) {
    return <Server className={cn("text-emerald-600 shrink-0", className)} style={{ width: size, height: size }} />;
  }

  if (normalized.includes('git')) {
    return <GitBranch className={cn("text-orange-600 shrink-0", className)} style={{ width: size, height: size }} />;
  }

  if (normalized.includes('figma')) {
    return <Palette className={cn("text-purple-500 shrink-0", className)} style={{ width: size, height: size }} />;
  }

  if (normalized.includes('framer')) {
    return <Sparkles className={cn("text-pink-500 shrink-0", className)} style={{ width: size, height: size }} />;
  }

  // Fallbacks by category
  if (normalized.includes('database') || normalized.includes('sql')) {
    return <Database className={cn("text-cyan-600 shrink-0", className)} style={{ width: size, height: size }} />;
  }

  return <Terminal className={cn("text-stone-700 shrink-0", className)} style={{ width: size, height: size }} />;
};
