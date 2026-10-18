"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/components/providers/LanguageContext';
import { DOSSIER_FOLDERS, DOSSIER_DATA } from '@/data/dossierData';
import { DossierTabId, DossierFolderMeta } from '@/types/dossier';
import { BinderHoles } from '@/components/common/BinderHoles';
import { PaperClip } from '@/components/common/PaperClip';
import { AboutSection } from '@/components/sections/AboutSection';
import { InterestsSection } from '@/components/sections/InterestsSection';
import { SkillsSection } from '@/components/sections/SkillsSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { CertificatesSection } from '@/components/sections/CertificatesSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useTheme, themes, THEME_CONFIGS, Theme } from '@/components/providers/ThemeContext';
import { DossierThemeSelector } from './DossierThemeSelector';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { 
  ArrowRight, 
  ArrowLeft, 
  ChevronDown, 
  ChevronUp, 
  FolderArchive, 
  Layers, 
  RotateCcw, 
  Sparkles,
  Info,
  Volume2,
  VolumeX,
  Palette,
  Globe,
  Check,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DossierInteractiveDeckProps {
  initialFolderId?: DossierTabId;
  defaultMode?: 'deck' | 'case';
}

export const DossierInteractiveDeck: React.FC<DossierInteractiveDeckProps> = ({
  initialFolderId = 'about',
  defaultMode = 'deck',
}) => {
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { soundEnabled, toggleSound, play } = useAudioFX();
  const [viewMode, setViewMode] = useState<'deck' | 'case'>(defaultMode);
  const [activeFolderId, setActiveFolderId] = useState<DossierTabId>(initialFolderId);
  const [expandedPreview, setExpandedPreview] = useState<Record<string, boolean>>({});
  const [showArchiveInfo, setShowArchiveInfo] = useState<boolean>(false);

  const currentIndex = DOSSIER_FOLDERS.findIndex((f) => f.id === activeFolderId);
  const activeFolder = DOSSIER_FOLDERS[currentIndex] || DOSSIER_FOLDERS[0];
  const nextFolder = DOSSIER_FOLDERS[(currentIndex + 1) % DOSSIER_FOLDERS.length];

  const handleSelectFolder = useCallback((id: DossierTabId) => {
    play('tab');
    setActiveFolderId(id);
    setViewMode('case');
    window.location.hash = id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [play]);

  // URL Hash Sync: allows direct linking like /dossier#interests
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '') as DossierTabId;
      const found = DOSSIER_FOLDERS.find((f) => f.id === hash);
      if (found) {
        setActiveFolderId(found.id);
        setViewMode('case');
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    window.addEventListener('popstate', handleHash);
    return () => {
      window.removeEventListener('hashchange', handleHash);
      window.removeEventListener('popstate', handleHash);
    };
  }, []);

  // Keyboard navigation shortcuts: ESC to close, ArrowLeft / ArrowRight to switch
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewMode('deck');
        window.history.pushState(null, '', window.location.pathname);
      } else if (viewMode === 'case') {
        if (e.key === 'ArrowRight') {
          const next = (currentIndex + 1) % DOSSIER_FOLDERS.length;
          handleSelectFolder(DOSSIER_FOLDERS[next].id);
        } else if (e.key === 'ArrowLeft') {
          const prev = (currentIndex - 1 + DOSSIER_FOLDERS.length) % DOSSIER_FOLDERS.length;
          handleSelectFolder(DOSSIER_FOLDERS[prev].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, currentIndex, handleSelectFolder]);

  const handleBackToDeck = () => {
    play('modal');
    setViewMode('deck');
    window.history.pushState(null, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const togglePreview = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    play('toggle');
    setExpandedPreview((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderActiveSection = () => {
    switch (activeFolderId) {
      case 'about':
        return <AboutSection />;
      case 'interests':
        return <InterestsSection />;
      case 'skills':
        return <SkillsSection />;
      case 'projects':
        return <ProjectsSection />;
      case 'certificates':
        return <CertificatesSection />;
      case 'contact':
        return <ContactSection />;
      default:
        return <AboutSection />;
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#121316] text-[#f4efe6] font-sans selection:bg-red-600 selection:text-white">
      <AnimatePresence mode="wait">
        {viewMode === 'deck' ? (
          /* ========================================================================= */
          /* 1. DECK VIEW (OVERVIEW STACKED FOLDERS)                                    */
          /* ========================================================================= */
          <motion.div
            key="deck-view"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.25 }}
            className="max-w-6xl w-full mx-auto py-8 sm:py-12 px-4 sm:px-6 space-y-10"
          >
            {/* Top BoatMie Archival System Header */}
            <header className="flex items-center justify-between border-b border-neutral-800 pb-4 max-w-6xl w-full mx-auto">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-neutral-800 border border-neutral-700 flex items-center justify-center text-neutral-300">
                  <FolderArchive className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-sans font-black text-sm uppercase tracking-widest text-white">NARA ARCHIVES</span>
                  <span className="hidden sm:inline-block ml-2 text-[11px] font-mono text-neutral-500">SYS-DOSSIER v2.6</span>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                {/* Elegant Dossier Theme Switcher */}
                <DossierThemeSelector />

                {/* Language Switcher */}
                <button
                  onClick={() => {
                    play('click');
                    setLanguage(language === 'id' ? 'en' : 'id');
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-300 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-blue-400" />
                  <span>{language.toUpperCase()}</span>
                </button>

                {/* Sound FX Toggle */}
                <button
                  onClick={() => {
                    toggleSound();
                    play('toggle');
                  }}
                  title={soundEnabled ? (language === 'id' ? 'Senyapkan Audio' : 'Mute Audio') : (language === 'id' ? 'Aktifkan Audio' : 'Enable Audio')}
                  className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-neutral-500" />}
                </button>

                {/* Archive Info Button */}
                <button
                  onClick={() => {
                    play('modal');
                    setShowArchiveInfo(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-300 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5 text-blue-400" />
                  <span className="hidden sm:inline">Archive Info</span>
                </button>
              </div>
            </header>

            {/* Dossier Header Info */}
            <div className="space-y-4 max-w-4xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 font-mono text-xs text-neutral-400">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <span>INTERACTIVE TACTILE PORTFOLIO // WEST JAVA</span>
              </div>

              <h1 className="font-sans text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight text-white uppercase leading-none">
                NARA&apos;S DOSSIER
              </h1>
              <p className="font-serif text-lg sm:text-2xl text-neutral-300 leading-relaxed max-w-3xl">
                {language === 'id'
                  ? 'Situs portofolio pribadi bergaya map arsip fisik bertumpuk. Jelajahi catatan lapangan, cetak biru keahlian teknis, dan arsip karya digital melalui tab folder interaktif di bawah ini.'
                  : 'Interactive physical dossier portfolio of Nara Andra Tyaga. Explore field notes, engineering blueprints, and case archives through the tactile stacked folder deck below.'}
              </p>
            </div>

            {/* Stacked Colored Folder Cards */}
            <div className="pt-4 space-y-3 sm:space-y-4">
              {DOSSIER_FOLDERS.map((folder, index) => {
                const isExpanded = !!expandedPreview[folder.id];

                return (
                  <div
                    key={folder.id}
                    className="relative rounded-t-xl sm:rounded-t-2xl shadow-xl transition-all overflow-hidden border-t border-l border-r border-white/20"
                    style={{ backgroundColor: folder.folderColor }}
                  >
                    <div className="flex flex-wrap items-center justify-between p-3 sm:p-4 gap-3">
                      {/* Left: Folder Click Button */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleSelectFolder(folder.id)}
                          onMouseEnter={() => play('hover')}
                          className="group flex items-center gap-3 px-4 sm:px-6 py-2.5 sm:py-3 bg-white/15 hover:bg-white/25 rounded-lg border border-white/30 text-white font-sans text-xl sm:text-2xl uppercase tracking-wider transition-all shadow-inner hover:scale-[1.01] cursor-pointer"
                        >
                          <span className="font-mono text-xs opacity-75 px-1.5 py-0.5 rounded bg-black/30">
                            {folder.indexNumber}
                          </span>
                          <span className="font-black">{folder.label}</span>
                          <ArrowRight className="w-5 h-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </button>
                      </div>

                      {/* Right: Category Label & Preview Toggle Button */}
                      <div className="flex items-center gap-3">
                        <span className="hidden md:inline-block font-mono text-xs uppercase tracking-widest text-white/80">
                          {folder.category}
                        </span>
                        <button
                          onClick={(e) => togglePreview(folder.id, e)}
                          onMouseEnter={() => play('hover')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-black/25 hover:bg-black/40 text-white font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
                          aria-expanded={isExpanded}
                          aria-label={`Toggle details for ${folder.label}`}
                        >
                          <span>{language === 'id' ? 'Pratinjau' : 'Preview'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Expandable Preview Drawer */}
                    {isExpanded && (
                      <div className="p-4 sm:p-6 bg-black/30 border-t border-white/15 font-mono text-xs text-white/90 space-y-3">
                        <p className="font-serif text-sm sm:text-base leading-relaxed text-white">
                          {folder.categoryDesc}
                        </p>
                        <div className="flex items-center justify-between pt-2">
                          <span className="text-[11px] opacity-75 uppercase">
                            STATUS: ARSIP TERVERIFIKASI
                          </span>
                          <button
                            onClick={() => handleSelectFolder(folder.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-white text-neutral-900 font-bold uppercase text-[11px] hover:bg-neutral-100 transition-colors cursor-pointer"
                          >
                            <span>{language === 'id' ? 'Buka Berkas Penuh' : 'Open Case File'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* BoatMie Tactical Footer */}
            <footer className="border-t border-neutral-800 pt-6 max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between text-neutral-500 font-mono text-xs gap-4 mt-12">
              <div>© 2026 NARA // ANDRA TYAGA. ALL RIGHTS RESERVED.</div>
              <div className="flex items-center gap-4">
                <span>BUILT WITH NEXT.JS &amp; FRAMER MOTION</span>
                <span>ESTETIKA DOSSIER ARSIP</span>
              </div>
            </footer>
          </motion.div>
        ) : (
          /* ========================================================================= */
          /* 2. CASE VIEW (ACTIVE FOLDER DECK WITH SIDEBAR & TOP BAR)                   */
          /* ========================================================================= */
          <motion.div
            key="case-view"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.28 }}
            className="min-h-screen flex flex-col"
          >
            {/* Sticky Top Header Navigation */}
            <header className="sticky top-0 z-50 bg-[#121316]/95 backdrop-blur-md border-b border-neutral-800 px-4 sm:px-8 py-3">
              <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                {/* Back to Deck Overview Button & Sound Toggle */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleBackToDeck}
                    onMouseEnter={() => play('hover')}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white font-mono text-xs uppercase tracking-wider transition-all hover:translate-x-[-2px] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {language === 'id' ? 'SEMUA MAP / OVERVIEW' : 'ALL FOLDERS / OVERVIEW'}
                    </span>
                    <span className="sm:hidden">STACK</span>
                  </button>

                  <button
                    onClick={toggleSound}
                    title={soundEnabled ? (language === 'id' ? 'Senyapkan Audio' : 'Mute Tactile Audio') : (language === 'id' ? 'Aktifkan Audio' : 'Enable Tactile Audio')}
                    aria-label="Toggle tactile sound FX"
                    className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-neutral-500" />}
                  </button>
                </div>

                {/* Current Folder Indicator */}
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shadow-xs"
                    style={{ backgroundColor: activeFolder.folderColor }}
                  />
                  <span className="font-sans font-black text-sm sm:text-base uppercase tracking-wider text-white">
                    {`${activeFolder.indexNumber} // ${activeFolder.label}`}
                  </span>
                </div>

                {/* Right Controls: Theme Dropdown, Language & Next Folder Shortcut */}
                <div className="flex items-center gap-2 sm:gap-3">
                  {/* Elegant Dossier Theme Switcher */}
                  <div className="hidden md:block">
                    <DossierThemeSelector compact />
                  </div>

                  <button
                    onClick={() => {
                      play('click');
                      setLanguage(language === 'id' ? 'en' : 'id');
                    }}
                    className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-300 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5 text-blue-400" />
                    <span>{language.toUpperCase()}</span>
                  </button>

                  <button
                    onClick={() => handleSelectFolder(nextFolder.id)}
                    onMouseEnter={() => play('hover')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-300 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <span className="hidden sm:inline">NEXT:</span>
                    <span>{nextFolder.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </header>

            {/* Main Content Layout with Sidebar Index */}
            <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-6 relative">
              
              {/* Primary Colored Folder Envelope Container */}
              <div
                className="flex-1 rounded-t-2xl sm:rounded-t-3xl shadow-2xl p-2 sm:p-4 md:p-6 transition-colors duration-500 relative border-t-2 border-l-2 border-r-2 border-white/25"
                style={{ backgroundColor: activeFolder.folderColor }}
              >
                {/* Envelope Top Header Bar */}
                <div className="flex items-center justify-between pb-3 px-2 text-white">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
                    <span className="px-2 py-0.5 rounded bg-black/30 font-bold">
                      {activeFolder.indexNumber}
                    </span>
                    <span className="font-bold text-sm tracking-wide">
                      {activeFolder.category}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] opacity-80 hidden sm:inline-block">
                    NARA ARCHIVAL SYSTEM // 2026
                  </span>
                </div>

                {/* Inner Crisp Paper Sheet */}
                <motion.div
                  key={activeFolder.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className="bg-[#fcfaf4] text-neutral-900 rounded-sm sm:rounded-md shadow-2xl relative p-4 sm:p-8 lg:p-12 min-h-[750px] border border-neutral-300/80"
                >
                  {/* Binder Holes along left margin */}
                  <div className="hidden sm:block absolute left-2 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                    <BinderHoles count={3} orientation="vertical" side="left" />
                  </div>

                  {/* Metallic Paperclip on top right */}
                  <div className="absolute -top-7 right-12 z-20 hidden sm:block pointer-events-none">
                    <PaperClip variant="silver" size="md" rotation={10} />
                  </div>

                  {/* Render Active Section Content */}
                  <div className="sm:pl-8 lg:pl-10">
                    {renderActiveSection()}
                  </div>

                  {/* Next File in Sequence Card Banner */}
                  <div className="mt-16 pt-8 border-t-2 border-dashed border-neutral-300 sm:pl-8 lg:pl-10">
                    <div
                      onClick={() => handleSelectFolder(nextFolder.id)}
                      onMouseEnter={() => play('hover')}
                      className="group cursor-pointer p-6 rounded-lg shadow-md transition-all hover:shadow-xl hover:scale-[1.01] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-white"
                      style={{ backgroundColor: nextFolder.folderColor }}
                    >
                      <div>
                        <div className="font-mono text-xs uppercase tracking-widest opacity-80 mb-1">
                          NEXT FILE IN SEQUENCE
                        </div>
                        <h4 className="font-sans font-black text-2xl sm:text-3xl uppercase tracking-tight">
                          {`${nextFolder.indexNumber} // ${nextFolder.label}`}
                        </h4>
                        <p className="font-serif text-sm opacity-90 mt-1 max-w-xl">
                          {nextFolder.categoryDesc}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2 rounded bg-white text-neutral-950 font-mono text-xs uppercase font-bold tracking-wider group-hover:bg-neutral-100 transition-colors shrink-0">
                        <span>Buka {nextFolder.label}</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Right Sidebar: Dossier Index Navigation */}
              <aside className="lg:w-48 shrink-0 flex flex-col gap-2 z-30">
                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400 px-1 mb-1 hidden lg:block">
                  DOSSIER INDEX
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                  {DOSSIER_FOLDERS.map((folder) => {
                    const isActive = folder.id === activeFolder.id;

                    return (
                      <button
                        key={folder.id}
                        onClick={() => handleSelectFolder(folder.id)}
                        onMouseEnter={() => play('hover')}
                        style={{ backgroundColor: folder.folderColor }}
                        className={cn(
                          "p-3 rounded text-left transition-all text-white border border-white/20 shadow-md cursor-pointer",
                          isActive
                            ? "ring-2 ring-white shadow-xl translate-x-1 brightness-110 font-bold"
                            : "opacity-85 hover:opacity-100 hover:brightness-105 hover:translate-x-0.5"
                        )}
                      >
                        <div className="flex items-center justify-between font-mono text-[10px] font-bold opacity-80 uppercase mb-1">
                          <span>{folder.indexNumber}</span>
                          {isActive && (
                            <span className="font-bold text-[9px] bg-black/30 px-1.5 py-0.5 rounded tracking-wider">
                              ● ACTIVE
                            </span>
                          )}
                        </div>
                        <div className="font-sans text-base sm:text-lg uppercase tracking-wider leading-tight text-white drop-shadow-xs font-black">
                          {folder.label}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Keyboard Shortcuts Hint Panel */}
                <div className="mt-4 p-3.5 bg-neutral-900 rounded border border-neutral-800 font-mono text-[11px] text-neutral-400 space-y-1.5 hidden lg:block">
                  <div className="font-bold text-neutral-200 uppercase">
                    KEYBOARD SHORTCUTS
                  </div>
                  <div>[ESC] Overview Stack</div>
                  <div>[← / →] Prev / Next File</div>
                </div>
              </aside>

            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Archive Info Modal Overlay */}
      <AnimatePresence>
        {showArchiveInfo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative max-w-lg w-full bg-[#1c1d22] border border-neutral-700 text-[#f4efe6] rounded-xl p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-neutral-700 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                  <span className="font-mono text-xs font-bold text-neutral-300 uppercase tracking-widest">
                    SYS-DOSSIER v2.6 // TELEMETRY
                  </span>
                </div>
                <button
                  onClick={() => setShowArchiveInfo(false)}
                  className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 font-mono text-xs text-neutral-300">
                <div className="flex justify-between py-1 border-b border-neutral-800">
                  <span className="text-neutral-500">SUBJECT:</span>
                  <span className="font-bold text-white">Nara Andra Tyaga</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-800">
                  <span className="text-neutral-500">ROLE / CALLSIGN:</span>
                  <span className="text-white">Full-Stack Web Ecosystem Developer</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-800">
                  <span className="text-neutral-500">AFFILIATION:</span>
                  <span className="text-white">SMK Wikrama Bogor (PPLG)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-800">
                  <span className="text-neutral-500">OPERATIONAL BASE:</span>
                  <span className="text-white">Bogor, West Java, Indonesia</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-800">
                  <span className="text-neutral-500">CLEARANCE:</span>
                  <span className="text-emerald-400 font-bold">LEVEL 4 // UNRESTRICTED</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-800">
                  <span className="text-neutral-500">ARCHIVE PARITY:</span>
                  <span className="text-blue-400 font-bold">100% MOSBY / BOATMIE ARCHIVE SPEC</span>
                </div>
              </div>

              <p className="font-serif text-xs text-neutral-400 leading-relaxed italic">
                {language === 'id'
                  ? 'Portofolio taktis interaktif dengan estetika berkas fisik: lubang binder, klip logam, stempel tinta rahasia, bukti foto polaroid, tipografi drop-cap editorial, dan umpan balik audio multi-sensori.'
                  : 'Interactive tactile dossier portfolio featuring physical stationery aesthetics: binder holes, metallic clips, classified ink stamps, polaroid evidence, drop-cap editorial typography, and multi-sensory audio feedback.'}
              </p>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setShowArchiveInfo(false)}
                  className="px-4 py-2 rounded bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-xs uppercase font-bold tracking-wider transition-colors cursor-pointer"
                >
                  {language === 'id' ? 'Tutup Berkas' : 'Dismiss File'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
