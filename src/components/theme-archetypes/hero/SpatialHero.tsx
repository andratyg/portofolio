"use client";

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Download, Sparkles, Compass, Eye, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { notifyDynamicIsland } from '@/components/features/DynamicIslandNotification';
import { ThemeAvailabilityBadge } from '@/components/common/ThemeAvailabilityBadge';

export const SpatialHero: React.FC<ThemeHeroVariantProps> = ({
  profile,
  language,
  localTime,
  displayText,
  cvUrl,
}) => {
  const { play } = useAudioFX();
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const name = profile?.name || 'Nara Andra Tyaga';
  const role = language === 'id' ? (profile?.roleId || 'Full-Stack Developer') : (profile?.roleEn || 'Full-Stack Developer');
  const headline = language === 'id' ? (profile?.heroSubtitleId || '') : (profile?.heroSubtitleEn || profile?.heroSubtitleId || '');

  return (
    <div className="w-full text-slate-800">
      {/* Pinned Dynamic Island Pill Notification Capsule */}
      <div className="flex justify-center mb-6">
        <button
          onClick={() => {
            play('click');
            notifyDynamicIsland({
              title: 'VisionOS Spatial Mode',
              subtitle: 'Spatial Glass Experience Active',
              icon: 'sparkles',
            });
          }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur-2xl border border-white/80 shadow-[0_8px_24px_rgba(0,122,255,0.12),inset_0_1px_1px_rgba(255,255,255,0.9)] text-xs font-semibold text-slate-700 hover:scale-105 active:scale-95 transition-all"
        >
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          <span>Spatial Experience</span>
          <span className="text-slate-400">·</span>
          <span className="text-blue-600 font-bold">{localTime || 'WIB (GMT+7)'}</span>
        </button>
      </div>

      {/* VisionOS Floating Frosted Glass Bento Panel */}
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        className="relative rounded-[2.5rem] bg-white/60 backdrop-blur-3xl border border-white/80 shadow-[0_24px_60px_-10px_rgba(0,122,255,0.14),inset_0_1.5px_2px_rgba(255,255,255,0.95)] p-8 sm:p-12 overflow-hidden transition-all duration-300"
        style={{
          background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(255,255,255,0.9) 0%, rgba(240,249,255,0.55) 60%)`,
        }}
      >
        {/* Specular Highlight Edge */}
        <div className="absolute inset-0 rounded-[2.5rem] pointer-events-none ring-1 ring-inset ring-white/60" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          
          {/* Left: Bio & Dynamic Headings (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <ThemeAvailabilityBadge theme="liquid" language={language} />
              </div>

              <h1 className="font-display-hero font-black tracking-tight text-slate-900">
                {name}
              </h1>

              <div className="flex items-center gap-2 text-xl sm:text-2xl font-bold text-blue-600 min-h-[36px]">
                <span className="text-blue-500 font-mono font-bold text-lg select-none">/</span>
                <span>{displayText?.replace(/—/g, '/') || role}</span>
              </div>
            </div>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed font-normal">
              {headline || (language === 'id'
                ? 'Menciptakan produk digital revolusioner dengan kehalusan estetika spasial modern, performa tanpa lag, dan interaksi mendalam.'
                : 'Crafting revolutionary digital products with modern spatial aesthetics, lag-free performance, and deeply engaging user interactions.')}
            </p>

            {/* VisionOS Frosted Capsule Buttons */}
            <div className="flex flex-wrap gap-4 pt-2">
              <Button
                asChild
                className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold px-7 py-3 shadow-[0_10px_25px_rgba(37,99,235,0.35)] transition-all hover:scale-105 active:scale-95"
                onClick={() => play('click')}
              >
                <Link href="#portfolio" className="flex items-center gap-2">
                  <span>{language === 'id' ? 'Jelajahi Karya Spasial' : 'Explore Spatial Projects'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>

              {cvUrl ? (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full bg-white/70 hover:bg-white text-slate-800 border-white/80 backdrop-blur-md px-6 py-3 font-semibold shadow-sm transition-all hover:scale-105 active:scale-95"
                  onClick={() => play('click')}
                >
                  <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-blue-500" />
                    <span>{language === 'id' ? 'Unduh CV / Resume' : 'Download CV'}</span>
                  </a>
                </Button>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full bg-white/70 hover:bg-white text-slate-800 border-white/80 backdrop-blur-md px-6 py-3 font-semibold"
                >
                  <Link href="#contact">
                    <span>{language === 'id' ? 'Hubungi Saya' : 'Connect'}</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {/* Right: VisionOS Glass Widget (4 Cols) */}
          <div className="lg:col-span-4">
            <div className="rounded-3xl bg-white/75 backdrop-blur-xl border border-white/90 p-6 shadow-[0_15px_35px_rgba(0,122,255,0.08)] space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/60">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">Spatial Widget</div>
                    <div className="text-[10px] text-slate-500">Live Telemetry</div>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600">
                  ACTIVE
                </span>
              </div>

              <div className="space-y-3 text-xs text-slate-600">
                <div className="flex justify-between items-center">
                  <span>Backdrop Blur:</span>
                  <span className="font-semibold text-slate-800">32px Caustics</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Core Framework:</span>
                  <span className="font-semibold text-blue-600">Next.js 15 App</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Responsive Engine:</span>
                  <span className="font-semibold text-slate-800">Adaptive Squircle</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Fluid Motion:</span>
                  <span className="font-semibold text-emerald-600">Spring Physics</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60 text-[11px] text-slate-500 italic text-center">
                {language === 'id' ? '“Kesederhanaan adalah puncak kecanggihan.”' : '“Simplicity is the ultimate sophistication.”'}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
