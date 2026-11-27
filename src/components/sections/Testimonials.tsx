"use client"

import React, { useState, useEffect } from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { useTheme } from '../providers/ThemeContext';
import { Quote, Star, Terminal, Sparkles, MessageSquareQuote, CheckCircle2, Snowflake, Moon, CloudRain } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { m as motion } from 'framer-motion';

export const Testimonials = () => {
  const { t, language } = useLanguage();
  const { testimonials, profile } = useProjectStore();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? theme : 'light';

  const sectionTitle = language === 'id' 
    ? (profile?.testimonialsTitleId || t.testimonials) 
    : (profile?.testimonialsTitleEn || t.testimonials);

  if (!testimonials || testimonials.length === 0) return null;

  return (
    <section className={cn("py-20 md:py-32 relative overflow-hidden transition-colors duration-500", currentTheme === 'bogor' && "bg-[#060907] text-[#f2f6f3]", currentTheme === 'dark' && "bg-[#0e0a1a] text-[#f7f5fc]", currentTheme === 'light' && "bg-[#f4f9fe] text-[#0f1f38]")}>
      {/* Background Ambience */}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(109,87,168,0.10),transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'light' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(56,189,248,0.08),transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'liquid' && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-primary/6 rounded-full blur-[140px] pointer-events-none" />
      )}

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-6xl">
        {/* ========================================================================= */}
        {/* THEME HEADERS */}
        {/* ========================================================================= */}
        {currentTheme === 'dark' ? (
          <div className="mb-14 md:mb-20 space-y-2.5 text-center sm:text-left">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b5acd1] block">
              {language === 'id' ? 'Catatan Rekomendasi & Umpan Balik' : 'Endorsements & Engineering Feedback'}
            </span>
            <h2 className="font-headline text-3xl sm:text-4xl md:text-5xl font-black tracking-wide text-white uppercase">
              {sectionTitle}
            </h2>
          </div>
        ) : currentTheme === 'light' ? (
          <div className="mb-14 md:mb-20 flex flex-col md:flex-row md:items-end justify-between border-b border-[#bfdbfe] pb-6 gap-6">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-[#93c5fd] text-[#0f5ba8] text-xs font-bold uppercase tracking-widest shadow-2xs">
                {language === 'id' ? 'Testimoni & Rekomendasi' : 'Endorsements & Feedback'}
              </span>
              <h2 className="text-3xl sm:text-5xl font-black font-headline tracking-tight text-[#0f1f38]">
                {language === 'id' ? 'Kesan Kolaborator' : 'Collaborator Endorsements'}
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-[#d13252] text-[#d13252]" />
              ))}
            </div>
          </div>
        ) : currentTheme === 'catppuccin' ? (
          <div className="text-center mb-16 md:mb-24 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100/80 border border-amber-900/20 text-amber-950 text-xs font-bold shadow-xs">
              <Quote className="h-3.5 w-3.5 text-amber-800" />
              <span>{language === 'id' ? 'Catatan Rekan & Kolaborator' : 'Notes & Warm Words'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              {sectionTitle}
            </h2>
          </div>
        ) : currentTheme === 'sunset' ? (
          <div className="text-center mb-16 md:mb-20 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-wider">
              <Quote className="h-3.5 w-3.5" />
              <span>{language === 'id' ? 'Suara Rekan & Klien' : 'Collaborator Voices'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black font-headline tracking-tight bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 bg-clip-text text-transparent">
              {sectionTitle}
            </h2>
          </div>
        ) : currentTheme === 'ramadan' ? (
          <div className="text-center mb-16 md:mb-20 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold tracking-widest uppercase">
              <Moon className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'id' ? 'Untaian Apresiasi & Doa Baik' : 'Kind Words & Endorsements'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold font-serif tracking-tight text-amber-200">
              {sectionTitle}
            </h2>
          </div>
        ) : currentTheme === 'imlek' ? (
          <div className="text-center mb-16 md:mb-20 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-950/40 border border-red-700/40 text-amber-400 text-xs font-bold tracking-widest uppercase">
              <span className="w-3 h-4 rounded-[40%_40%_35%_35%] bg-gradient-to-b from-amber-400 to-amber-600 border border-amber-300/50 shadow-[0_0_6px_rgba(234,179,8,0.5)] inline-block shrink-0" />
              <span>讚譽 · {language === 'id' ? 'Rekomendasi & Pujian' : 'Endorsements'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold font-serif tracking-tight text-amber-300">
              {sectionTitle}
            </h2>
          </div>
        ) : currentTheme === 'natal' ? (
          <div className="text-center mb-16 md:mb-20 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/30 border border-cyan-400/30 text-cyan-200 text-xs font-bold tracking-wider">
              <Snowflake className="w-3.5 h-3.5 text-cyan-300 animate-spin-slow" />
              <span>{language === 'id' ? 'Catatan Rekan Kerja' : 'Collaborator Notes'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-cyan-100">
              {sectionTitle}
            </h2>
          </div>
        ) : currentTheme === 'bogor' ? (
          <div className="mb-14 md:mb-20 space-y-2.5 text-center sm:text-left border-b border-white/10 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#6ee7b7] block">
                {language === 'id' ? '05 / Apresiasi Kolaborator' : '05 / Collaborator Attestations'}
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#f2f6f3]">
                {sectionTitle}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#9eb2a4] max-w-xs">
              {language === 'id'
                ? 'Refleksi kerjasama, integritas rekayasa, dan kemitraan profesional.'
                : 'Reflections on collaboration, engineering craftsmanship, and trusted partnerships.'}
            </p>
          </div>
        ) : (
          /* Liquid / Default */
          <div className="text-center mb-16 md:mb-24 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card text-primary text-xs font-bold tracking-wider uppercase backdrop-blur-xl">
              <MessageSquareQuote className="h-3.5 w-3.5" />
              <span>{language === 'id' ? 'Ulasan & Rekomendasi' : 'Client & Colleague Feedback'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              {sectionTitle}
            </h2>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TESTIMONIALS CARDS */}
        {/* ========================================================================= */}
        <div className="grid sm:grid-cols-2 gap-6 sm:gap-8">
          {testimonials.map((test, idx) => {
            const role = language === 'id' ? test.roleId : (test.roleEn || test.roleId);
            const content = language === 'id' ? test.contentId : (test.contentEn || test.contentId);
            const isValidAvatarUrl = test.avatarUrl && (test.avatarUrl.startsWith('http') || test.avatarUrl.startsWith('/'));

            return (
              <motion.div
                key={test.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="h-full"
              >
                {currentTheme === 'dark' ? (
                  /* Nocturnal Twilight Attestation Block */
                  <div className="h-full rounded-2xl bg-[#17112b]/95 border border-[#5b4891]/50 p-6 sm:p-8 flex flex-col justify-between font-sans relative overflow-hidden group hover:border-amber-400/55 transition-all duration-300 shadow-[0_14px_36px_rgba(6,4,14,0.75)]">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-4 pb-2.5 border-b border-[#342956]/70">
                        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                          {language === 'id' ? `Kolaborator 0${idx + 1}` : `Collaborator 0${idx + 1}`}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-amber-300 bg-[#231942] px-2.5 py-0.5 rounded-md border border-[#6b57a8]/50 font-semibold uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3 text-amber-400" />
                          {language === 'id' ? 'Terverifikasi' : 'Verified'}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#e2dcf2] leading-relaxed mb-6">
                        &ldquo;{content}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-[#342956]/70">
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-[#6b57a8]/50 bg-[#0e0a1a] flex items-center justify-center shrink-0">
                        {isValidAvatarUrl ? (
                          <Image src={test.avatarUrl} alt={test.name} fill className="object-cover" sizes="40px" />
                        ) : (
                          <span className="text-xs font-bold text-amber-400">{test.name ? test.name[0] : 'U'}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-white truncate">{test.name}</h4>
                        <p className="text-[11px] text-[#b5acd1] truncate">{role}</p>
                      </div>
                    </div>
                  </div>
                ) : currentTheme === 'light' ? (
                  /* Coastal Daylight Endorsement Card */
                  <div className="h-full rounded-2xl bg-white border border-[#bfdbfe] p-6 sm:p-8 flex flex-col justify-between shadow-[0_12px_32px_-12px_rgba(15,91,168,0.12)] hover:border-[#0f5ba8]/55 transition-all">
                    <div>
                      <Quote className="h-8 w-8 text-[#d13252]/30 mb-3" />
                      <p className="text-sm sm:text-base text-[#0f1f38] leading-relaxed mb-6">
                        &ldquo;{content}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-4 pt-4 border-t border-[#e0f0fe]">
                      <div className="relative w-11 h-11 rounded-full overflow-hidden border border-[#93c5fd] bg-[#e0f0fe] shrink-0">
                        {isValidAvatarUrl ? (
                          <Image src={test.avatarUrl} alt={test.name} fill className="object-cover" sizes="44px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-[#0f5ba8] bg-[#e0f0fe]">
                            {test.name ? test.name[0] : 'U'}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-[#0f1f38] truncate">{test.name}</h4>
                        <p className="text-xs font-semibold text-[#3d5678] truncate">{role}</p>
                      </div>
                    </div>
                  </div>
                ) : currentTheme === 'catppuccin' ? (
                  /* Cozy Scrapbook Guestbook Card */
                  <div className="h-full craft-stitched-border bg-card/95 p-6 sm:p-8 rounded-2xl relative flex flex-col justify-between shadow-md hover:-translate-y-1 transition-all duration-300">
                    <div className="washi-tape-strip -top-3 left-6 w-20" />
                    <div>
                      <div className="flex gap-1 mb-4 text-amber-600">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-600 text-amber-600" />
                        ))}
                      </div>
                      <p className="text-sm sm:text-base text-foreground leading-relaxed mb-6 italic">
                        &ldquo;{content}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-amber-900/15">
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-amber-900/20 bg-amber-100/70 shrink-0">
                        {isValidAvatarUrl ? (
                          <Image src={test.avatarUrl} alt={test.name} fill className="object-cover" sizes="40px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-bold text-amber-950">
                            {test.name ? test.name[0] : 'U'}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-foreground">{test.name}</h4>
                        <p className="text-xs text-muted-foreground">{role}</p>
                      </div>
                    </div>
                  </div>
                ) : currentTheme === 'sunset' ? (
                  /* Sunset Horizon Glass Card */
                  <div className="h-full glass-card p-6 sm:p-8 rounded-[2rem] border border-orange-500/20 bg-gradient-to-br from-card/90 to-orange-950/10 flex flex-col justify-between shadow-lg">
                    <div>
                      <div className="flex gap-1 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <p className="text-sm sm:text-base text-foreground/90 leading-relaxed mb-6 italic">
                        &ldquo;{content}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-orange-500/20">
                      <div className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-orange-400/50 bg-muted shrink-0 shadow-md">
                        {isValidAvatarUrl ? (
                          <Image src={test.avatarUrl} alt={test.name} fill className="object-cover" sizes="44px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-orange-400 bg-orange-500/10">
                            {test.name ? test.name[0] : 'U'}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-foreground">{test.name}</h4>
                        <p className="text-xs text-orange-400 font-medium">{role}</p>
                      </div>
                    </div>
                  </div>
                ) : currentTheme === 'ramadan' ? (
                  /* Sacred Mihrab Arch Card */
                  <div className="h-full mihrab-arch-card p-6 sm:p-8 border border-amber-500/30 bg-card/90 flex flex-col justify-between shadow-lg">
                    <div>
                      <div className="flex gap-1 mb-4 text-amber-300">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-300" />
                        ))}
                      </div>
                      <p className="text-sm sm:text-base text-amber-100 font-serif leading-relaxed mb-6 italic">
                        &ldquo;{content}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-amber-500/20">
                      <div className="relative w-11 h-11 rounded-lg overflow-hidden border border-amber-400/50 bg-amber-950/60 shrink-0">
                        {isValidAvatarUrl ? (
                          <Image src={test.avatarUrl} alt={test.name} fill className="object-cover" sizes="44px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-serif font-bold text-amber-300">
                            {test.name ? test.name[0] : 'U'}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-sm text-amber-200">{test.name}</h4>
                        <p className="text-xs text-amber-300/70 font-serif">{role}</p>
                      </div>
                    </div>
                  </div>
                ) : currentTheme === 'imlek' ? (
                  /* Imperial Chinese Scroll Commendation */
                  <div className="h-full p-6 sm:p-8 rounded-2xl border-2 border-red-700/40 bg-gradient-to-br from-card to-red-950/30 flex flex-col justify-between shadow-xl relative overflow-hidden">
                    <div className="oriental-seal-stamp top-3 right-3 text-[10px]">
                      贊
                    </div>
                    <div>
                      <div className="flex gap-1 mb-4 text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                        ))}
                      </div>
                      <p className="text-sm sm:text-base text-amber-100 font-serif leading-relaxed mb-6 italic">
                        &ldquo;{content}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-red-700/30">
                      <div className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-amber-500 bg-red-950 shrink-0">
                        {isValidAvatarUrl ? (
                          <Image src={test.avatarUrl} alt={test.name} fill className="object-cover" sizes="44px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-amber-300">
                            {test.name ? test.name[0] : 'U'}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-sm text-amber-200">{test.name}</h4>
                        <p className="text-xs text-amber-400/80 font-serif">{role}</p>
                      </div>
                    </div>
                  </div>
                ) : currentTheme === 'natal' ? (
                  /* Frost Window Review Card */
                  <div className="h-full frost-window-card p-6 sm:p-8 border border-cyan-400/30 bg-card/80 flex flex-col justify-between shadow-lg">
                    <div>
                      <div className="flex gap-1 mb-4 text-cyan-300">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-cyan-300" />
                        ))}
                      </div>
                      <p className="text-sm sm:text-base text-cyan-100 leading-relaxed mb-6 italic">
                        &ldquo;{content}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-cyan-400/20">
                      <div className="relative w-11 h-11 rounded-full overflow-hidden border border-cyan-300/50 bg-cyan-950/60 shrink-0">
                        {isValidAvatarUrl ? (
                          <Image src={test.avatarUrl} alt={test.name} fill className="object-cover" sizes="44px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-cyan-200">
                            {test.name ? test.name[0] : 'U'}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-cyan-100">{test.name}</h4>
                        <p className="text-xs text-cyan-300/80">{role}</p>
                      </div>
                    </div>
                  </div>
                ) : currentTheme === 'bogor' ? (
                  /* Bogor Nocturnal Rainforest Attestation Card */
                  <div className="h-full rounded-sm border border-white/12 bg-[#0d130f] p-6 sm:p-8 flex flex-col justify-between shadow-lg hover:border-[#34d399]/50 transition-all duration-300">
                    <div>
                      <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10 text-xs">
                        <span className="font-bold text-[#9eb2a4] uppercase tracking-[0.16em]">
                          0{idx + 1} / {language === 'id' ? 'Kolaborator' : 'Collaborator'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6ee7b7] bg-[#14221a] border border-white/12 px-2.5 py-0.5 rounded-sm uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3 text-[#34d399]" />
                          <span>{language === 'id' ? 'Terverifikasi' : 'Verified'}</span>
                        </span>
                      </div>
                      <p className="text-sm sm:text-base text-[#e4ebe6] leading-relaxed mb-6">
                        &ldquo;{content}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3.5 pt-4 border-t border-white/10">
                      <div className="relative w-11 h-11 rounded-sm overflow-hidden border border-white/15 bg-[#060907] shrink-0">
                        {isValidAvatarUrl ? (
                          <Image src={test.avatarUrl} alt={test.name} fill className="object-cover" sizes="44px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-[#6ee7b7]">
                            {test.name ? test.name[0] : 'U'}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-[#f2f6f3] truncate">{test.name}</h4>
                        <p className="text-xs text-[#9eb2a4] truncate">{role}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Cupertino Liquid Glass Review */
                  <div className="h-full glass-card glow-card p-6 sm:p-8 rounded-[2rem] border border-white/10 flex flex-col justify-between backdrop-blur-xl shadow-lg">
                    <div>
                      <div className="flex gap-1 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-primary text-primary" />
                        ))}
                      </div>
                      <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6 italic">
                        &ldquo;{content}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-border/40">
                      <div className="relative w-11 h-11 rounded-full overflow-hidden border border-primary/30 bg-muted shrink-0 shadow-sm">
                        {isValidAvatarUrl ? (
                          <Image src={test.avatarUrl} alt={test.name} fill className="object-cover" sizes="44px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-primary bg-primary/10">
                            {test.name ? test.name[0] : 'U'}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-foreground">{test.name}</h4>
                        <p className="text-xs text-primary font-medium">{role}</p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
