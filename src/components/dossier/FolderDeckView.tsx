"use client";

import React from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { BinderHoles } from '@/components/common/BinderHoles';
import { DossierTabId } from '@/types/dossier';

interface FolderDeckViewProps {
  activeTab: DossierTabId;
  children: React.ReactNode;
  className?: string;
}

export const FolderDeckView: React.FC<FolderDeckViewProps> = ({
  activeTab,
  children,
  className,
}) => {
  return (
    <div className={cn("relative w-full", className)}>
      {/* Background Stacked Papers (Simulating real physical paper layers beneath) */}
      <div 
        className="absolute inset-0 bg-[#ebe4d3] rounded-sm transform rotate-[0.6deg] translate-y-1.5 translate-x-1 border border-stone-400/40 shadow-sm pointer-events-none" 
        aria-hidden="true" 
      />
      <div 
        className="absolute inset-0 bg-[#f4ece0] rounded-sm transform -rotate-[0.4deg] translate-y-1 -translate-x-0.5 border border-stone-400/50 shadow-md pointer-events-none" 
        aria-hidden="true" 
      />

      {/* Primary Top Paper Sheet */}
      <div className="relative z-20 bg-[#fcfaf4] border-2 border-stone-800/30 rounded-sm shadow-[0_12px_36px_rgba(50,35,20,0.18)] overflow-hidden min-h-[580px]">
        {/* Subtle Ledger Paper Lines / Vintage Grid Overlay */}
        <div 
          className="absolute inset-0 opacity-[0.035] pointer-events-none bg-[radial-gradient(#222_1px,transparent_1px)] [background-size:16px_16px]" 
          aria-hidden="true" 
        />

        {/* Binder Holes along the left margin */}
        <BinderHoles count={4} orientation="vertical" side="left" className="hidden lg:flex" />

        {/* Watermark Security Notice */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-mono text-[60px] sm:text-[100px] lg:text-[130px] font-black uppercase text-amber-950/[0.025] select-none pointer-events-none tracking-[0.25em] -rotate-12 whitespace-nowrap"
          aria-hidden="true"
        >
          CONFIDENTIAL
        </div>

        {/* Animated Sheet Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12, scale: 0.995 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.995 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="relative z-10 p-4 sm:p-7 lg:pl-16 lg:pr-8 py-6"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
