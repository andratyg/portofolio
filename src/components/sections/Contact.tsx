"use client";

import React, { useState, useEffect } from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { useTheme } from '../providers/ThemeContext';
import { useThemeLayout } from '@/hooks/use-theme-layout';
import { LayoutFamily, ThemeContactVariantProps } from '@/types/theme-layout';
import { 
  Linkedin, 
  ExternalLink, 
  Github, 
  Instagram, 
  Mail, 
  MessageSquare,
  Radio, 
  Sparkles,
  Terminal,
  Flame,
  Waves
} from 'lucide-react';
import { TikTokIcon } from '@/components/icons/TikTokIcon';
import { cn } from '@/lib/utils';

// Archetypes
import { TerminalConsoleContact } from '../theme-archetypes/contact/TerminalConsoleContact';
import { SwissTelegramContact } from '../theme-archetypes/contact/SwissTelegramContact';
import { SpatialAirDropContact } from '../theme-archetypes/contact/SpatialAirDropContact';
import { JournalPostDeskContact } from '../theme-archetypes/contact/JournalPostDeskContact';
import { CoastalBottleContact } from '../theme-archetypes/contact/CoastalBottleContact';
import { PalaceMajlisContact } from '../theme-archetypes/contact/PalaceMajlisContact';
import { ScrollPacketContact } from '../theme-archetypes/contact/ScrollPacketContact';
import { CabinFiresideContact } from '../theme-archetypes/contact/CabinFiresideContact';
import { DossierDispatchContact } from '../theme-archetypes/contact/DossierDispatchContact';
import { BogorPavilionContact } from '../theme-archetypes/contact/BogorPavilionContact';

const CONTACT_REGISTRY: Record<string, React.FC<ThemeContactVariantProps>> = {
  dark: TerminalConsoleContact,
  light: SwissTelegramContact,
  editorial: SwissTelegramContact,
  liquid: SpatialAirDropContact,
  catppuccin: JournalPostDeskContact,
  sunset: CoastalBottleContact,
  ramadan: PalaceMajlisContact,
  imlek: ScrollPacketContact,
  natal: CabinFiresideContact,
  dossier: DossierDispatchContact,
  bogor: BogorPavilionContact,
};

const LAYOUT_FAMILY_FALLBACKS: Record<LayoutFamily, React.FC<ThemeContactVariantProps>> = {
  terminal: TerminalConsoleContact,
  editorial: SwissTelegramContact,
  spatial: SpatialAirDropContact,
  journal: JournalPostDeskContact,
  coastal: CoastalBottleContact,
  palace: PalaceMajlisContact,
  scroll: ScrollPacketContact,
  cabin: CabinFiresideContact,
  dossier: DossierDispatchContact,
  bogor: BogorPavilionContact,
};

// Inline WhatsApp SVG
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

export const Contact = () => {
  const { t, language } = useLanguage();
  const { profile } = useProjectStore();
  const { theme } = useTheme();
  const { layoutFamily } = useThemeLayout();
  const [mounted, setMounted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? theme : 'light';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = (form.elements.namedItem('name') as HTMLInputElement).value;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    const message = (form.elements.namedItem('message') as HTMLTextAreaElement).value;
    
    const honey = (form.elements.namedItem('_honey') as HTMLInputElement)?.value;

    if (honey) {
      // Bot detected, fake success
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSuccess(true);
        form.reset();
        setTimeout(() => setIsSuccess(false), 3000);
      }, 1000);
      return;
    }

    if (!email.includes('@')) {
      alert("Invalid Email");
      return;
    }

    setIsSubmitting(true);
    setIsSuccess(false);
    try {
      const { collection, addDoc, initializeFirestore, getFirestore } = await import('firebase/firestore');
      const { initializeFirebase } = await import('@/firebase');
      const services = initializeFirebase();
      let db;
      try {
        db = initializeFirestore(services.firebaseApp, { experimentalAutoDetectLongPolling: true });
      } catch {
        db = getFirestore(services.firebaseApp);
      }
      await addDoc(collection(db, 'messages'), {
        name,
        email,
        message,
        createdAt: new Date().toISOString()
      });
      setIsSuccess(true);
      form.reset();
      setTimeout(() => setIsSuccess(false), 3000);
    } catch {
      alert("Transmission Failed. Node error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const socialLinks = [
    { id: 'wa', label: t.waLink, value: profile.whatsapp, url: `https://wa.me/${profile.whatsapp}`, icon: WhatsAppIcon, color: 'bg-emerald-600', active: !!profile.whatsapp },
    { id: 'li', label: t.liLink, value: profile.linkedin?.replace('https://', ''), url: profile.linkedin, icon: Linkedin, color: 'bg-blue-600', active: !!profile.linkedin },
    { id: 'ig', label: 'Instagram', value: profile.instagram?.split('/').pop() || 'Instagram', url: profile.instagram, icon: Instagram, color: 'bg-pink-600', active: !!profile.instagram },
    { id: 'gh', label: 'GitHub', value: profile.github?.split('/').pop() || 'GitHub', url: profile.github, icon: Github, color: 'bg-zinc-800', active: !!profile.github },
    { id: 'tt', label: 'TikTok', value: profile.tiktok?.split('/').pop() || 'TikTok', url: profile.tiktok, icon: TikTokIcon, color: 'bg-black border border-zinc-700', active: !!profile.tiktok },
  ].filter(link => link.active);

  const VariantComponent = 
    CONTACT_REGISTRY[currentTheme] ||
    LAYOUT_FAMILY_FALLBACKS[layoutFamily] ||
    TerminalConsoleContact;

  return (
    <section id="contact" className={cn("py-20 md:py-32 relative overflow-hidden transition-colors duration-500 scroll-mt-16 sm:scroll-mt-20 md:scroll-mt-24", currentTheme === 'dark' && "bg-[#0e0a1a] text-[#f7f5fc]", currentTheme === 'light' && "bg-[#f4f9fe] text-[#0f1f38]", currentTheme === 'bogor' && "bg-[#060907] text-[#f2f6f3]")}>
      {/* Background Ambience */}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_15%,rgba(109,87,168,0.12),rgba(245,158,11,0.04)_55%,transparent_80%)] pointer-events-none" />
      )}
      {currentTheme === 'light' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_15%,rgba(15,91,168,0.07),transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'liquid' && (
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/5 to-transparent pointer-events-none" />
      )}

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-7xl">
        
        {/* ========================================================================= */}
        {/* HEADER: Bespoke per theme */}
        {/* ========================================================================= */}
        {currentTheme === 'dark' ? (
          <div className="text-center mb-16 md:mb-20 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b5acd1] block">
              {language === 'id' ? 'Mari Terhubung & Berkolaborasi' : "Let's Connect & Collaborate"}
            </span>
            <h2 className="font-headline text-3xl sm:text-5xl font-black uppercase tracking-wide text-white">
              {t.contactMe}
            </h2>
          </div>
        ) : currentTheme === 'light' ? (
          <div className="text-center mb-16 md:mb-20 space-y-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#93c5fd] text-[#0f5ba8] text-xs font-bold tracking-widest uppercase shadow-2xs">
              {language === 'id' ? 'Korespondensi & Kolaborasi' : 'Direct Correspondence'}
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#0f1f38] font-headline">
              {t.contactMe}
            </h2>
          </div>
        ) : currentTheme === 'catppuccin' ? (
          <div className="text-center mb-16 md:mb-20 space-y-4 font-serif">
            <div className="craft-stitched-border inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#fffcf7] text-xs text-amber-900">
              <span>{language === 'id' ? 'Meja Korespondensi Studio' : 'Studio Correspondence Desk'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#3b2b1b] dark:text-[#f2e9e1]">
              {t.contactMe}
            </h2>
          </div>
        ) : currentTheme === 'sunset' ? (
          <div className="text-center mb-16 md:mb-20 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-400/30 text-xs font-bold text-orange-600">
              <Waves className="w-3.5 h-3.5 text-orange-500" />
              <span>{language === 'id' ? 'Kanal Komunikasi Pesisir' : 'Coastal Direct Channels'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
              {t.contactMe}
            </h2>
          </div>
        ) : currentTheme === 'ramadan' ? (
          <div className="text-center mb-16 md:mb-20 space-y-4 font-serif">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/80 border border-yellow-500/30 text-xs text-yellow-300">
              <span>{language === 'id' ? 'Majlis Silaturahmi & Korespondensi' : 'Majlis Correspondence Desk'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-yellow-100">
              {t.contactMe}
            </h2>
          </div>
        ) : currentTheme === 'imlek' ? (
          <div className="text-center mb-16 md:mb-20 space-y-4 font-serif">
            <div className="oriental-seal-stamp inline-flex items-center gap-2 px-4 py-1.5 rounded-md bg-red-950 text-xs text-yellow-300 font-bold">
              <Mail className="w-3.5 h-3.5 text-yellow-400" />
              <span>传信结缘 · {language === 'id' ? 'Jalin Hubungan Baik' : 'Contact & Connect'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-yellow-200">
              {t.contactMe}
            </h2>
          </div>
        ) : currentTheme === 'natal' ? (
          <div className="text-center mb-16 md:mb-20 space-y-4 font-serif">
            <div className="frost-window-card inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-xs text-emerald-200">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>{language === 'id' ? 'Korespondensi Perapian Hangat' : 'Fireside Correspondence'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-100">
              {t.contactMe}
            </h2>
          </div>
        ) : currentTheme === 'bogor' ? (
          <div className="text-center mb-16 md:mb-20 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#6ee7b7] block">
              {language === 'id' ? '06 / Korespondensi & Kolaborasi' : '06 / Direct Correspondence'}
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#f2f6f3]">
              {t.contactMe}
            </h2>
          </div>
        ) : (
          <div className="text-center mb-16 md:mb-20 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card text-primary text-xs font-bold tracking-wider uppercase backdrop-blur-xl">
              <MessageSquare className="h-3.5 w-3.5 text-primary" />
              <span>{language === 'id' ? 'Hubungi Saya' : 'Get In Touch'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
              {t.contactMe}
            </h2>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TWO-COLUMN GRID: DIRECT CHANNELS & INTERACTIVE THEME CONSOLE */}
        {/* ========================================================================= */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Direct Channels (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="mb-6">
              <h3 className="text-xl font-bold text-foreground mb-2">
                {language === 'id' ? 'Saluran Langsung' : 'Direct Channels'}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {language === 'id' 
                  ? 'Pilih kanal komunikasi yang paling nyaman bagi Anda untuk memulai diskusi cepat.'
                  : 'Choose the most convenient platform to initiate our collaborative discussion.'}
              </p>
            </div>

            <div className="space-y-3">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "flex items-center gap-4 p-3.5 sm:p-4 rounded-xl border transition-all duration-300 group min-w-0",
                    currentTheme === 'dark' 
                      ? "bg-[#17112b]/90 border-[#5b4891]/45 hover:border-amber-400/60 hover:bg-[#1e1636] shadow-[0_10px_28px_rgba(6,4,14,0.65)]"
                      : currentTheme === 'light'
                      ? "bg-white border-[#bfdbfe] hover:border-[#0f5ba8]/60 hover:bg-[#f0f7ff] rounded-2xl shadow-xs"
                      : currentTheme === 'catppuccin'
                      ? "craft-stitched-border bg-card/90 rounded-2xl hover:-translate-y-0.5"
                      : currentTheme === 'ramadan'
                      ? "mihrab-arch-card border-amber-500/30 bg-card/80 hover:border-amber-400/60"
                      : currentTheme === 'imlek'
                      ? "border-red-700/40 bg-card/80 hover:border-amber-500/60"
                      : currentTheme === 'natal'
                      ? "frost-window-card border-cyan-400/30 bg-card/80 hover:border-cyan-300/60"
                      : currentTheme === 'bogor'
                      ? "rounded-sm bg-[#0d130f] border-white/12 hover:border-[#34d399]/55 hover:bg-[#141e18] text-[#f2f6f3] shadow-lg"
                      : "glass-card border-white/10 hover:border-primary/40 hover:-translate-y-0.5"
                  )}
                >
                  <div className={`p-2.5 ${link.color} rounded-lg text-white shadow-md shrink-0`}>
                    <link.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <div className="flex-1 min-w-0 overflow-hidden">
                    <p className="font-bold text-xs sm:text-sm text-foreground">{link.label}</p>
                    <p className="text-[11px] sm:text-xs text-muted-foreground truncate">{link.value}</p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground opacity-40 group-hover:opacity-100 group-hover:text-primary transition-all shrink-0" />
                </a>
              ))}

              {/* Email Card */}
              <a
                href={`mailto:${profile.email || 'admin@karyapro.app'}`}
                className={cn(
                  "flex items-center gap-4 p-3.5 sm:p-4 rounded-xl border transition-all duration-300 group min-w-0",
                  currentTheme === 'dark' 
                    ? "bg-[#17112b]/90 border-[#5b4891]/45 hover:border-amber-400/60 hover:bg-[#1e1636] shadow-[0_10px_28px_rgba(6,4,14,0.65)]"
                    : currentTheme === 'light'
                    ? "bg-white border-[#bfdbfe] hover:border-[#0f5ba8]/60 hover:bg-[#f0f7ff] rounded-2xl shadow-xs"
                    : currentTheme === 'catppuccin'
                    ? "craft-stitched-border bg-card/90 rounded-2xl hover:-translate-y-0.5"
                    : currentTheme === 'ramadan'
                    ? "mihrab-arch-card border-amber-500/30 bg-card/80 hover:border-amber-400/60"
                    : currentTheme === 'imlek'
                    ? "border-red-700/40 bg-card/80 hover:border-amber-500/60"
                    : currentTheme === 'natal'
                    ? "frost-window-card border-cyan-400/30 bg-card/80 hover:border-cyan-300/60"
                    : currentTheme === 'bogor'
                    ? "rounded-sm bg-[#0d130f] border-white/12 hover:border-[#34d399]/55 hover:bg-[#141e18] text-[#f2f6f3] shadow-lg"
                    : "glass-card border-white/10 hover:border-primary/40 hover:-translate-y-0.5"
                )}
              >
                <div className="p-2.5 bg-primary/10 border border-primary/20 rounded-lg text-primary shrink-0">
                  <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-xs sm:text-sm text-foreground">{t.emailLink || 'Email'}</p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground truncate">{profile.email || 'admin@karyapro.app'}</p>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground opacity-40 group-hover:opacity-100 group-hover:text-primary transition-all shrink-0" />
              </a>
            </div>
          </div>

          {/* Right Column: Delegated Archetype Console (7 Cols) with Reserved Min Height */}
          <div className="lg:col-span-7 min-h-[520px] flex items-center">
            <VariantComponent
              layoutFamily={layoutFamily}
              currentTheme={currentTheme}
              profile={profile}
              language={language}
              isSubmitting={isSubmitting}
              isSuccess={isSuccess}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
