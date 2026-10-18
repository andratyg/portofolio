import React from 'react';
import { cn } from '@/lib/utils';
import { DossierTabId } from '@/types/dossier';

interface FolderTabProps {
  id: DossierTabId;
  label: string;
  code: string;
  active: boolean;
  onClick: () => void;
  badge?: string;
  icon?: React.ReactNode;
}

export const FolderTab: React.FC<FolderTabProps> = ({
  id,
  label,
  code,
  active,
  onClick,
  badge,
  icon,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 transition-all duration-200 outline-none select-none text-left",
        "rounded-t-lg border-t-2 border-l-2 border-r-2 font-mono text-xs",
        active
          ? "z-30 bg-[#fbf8f0] text-stone-900 border-amber-900/35 shadow-[0_-4px_12px_rgba(78,53,36,0.12)] -mb-[2px] pb-3"
          : "z-10 bg-[#dfd3ba] hover:bg-[#ebd9c1] text-stone-700 hover:text-stone-900 border-amber-950/25 shadow-xs opacity-90 hover:opacity-100 translate-y-1 hover:translate-y-0"
      )}
      aria-selected={active}
      role="tab"
    >
      {/* File Index Tag */}
      <span className={cn(
        "text-[10px] sm:text-[11px] font-black uppercase px-1.5 py-0.5 rounded-xs transition-colors",
        active
          ? "bg-red-800 text-white shadow-xs"
          : "bg-amber-950/15 text-stone-700 group-hover:bg-amber-950/25"
      )}>
        {code}
      </span>

      {/* Tab Label */}
      <span className="font-bold tracking-tight text-xs sm:text-[13px] whitespace-nowrap">
        {label}
      </span>

      {/* Optional Badge */}
      {badge && (
        <span className="hidden md:inline-block text-[10px] font-semibold px-1 py-0.2 rounded-xs border border-amber-900/30 text-amber-950 bg-amber-100/60">
          {badge}
        </span>
      )}

      {/* Red Classification Underline for Active Tab */}
      {active && (
        <span className="absolute bottom-0 inset-x-2 h-0.5 bg-red-700" aria-hidden="true" />
      )}
    </button>
  );
};
