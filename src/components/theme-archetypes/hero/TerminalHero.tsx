"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  Download, 
  Wifi, 
  Activity, 
  Sparkles,
  Copy,
  Check,
  Code2,
  Clock,
  Layers,
  Star,
  ExternalLink,
  MapPin,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Mail,
  UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ProjectDetailModal } from '@/components/common/ProjectDetailModal';

export const TerminalHero: React.FC<ThemeHeroVariantProps> = ({
  profile,
  language,
  localTime,
  displayText,
  cvUrl,
  featuredProject,
}) => {
  const { play } = useAudioFX();
  const [activeTab, setActiveTab] = useState<'project' | 'profile' | 'skills'>('project');
  const [copied, setCopied] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  const name = profile?.name || 'Nara Andra Tyaga';
  const role = language === 'id' 
    ? (profile?.roleId || 'Full-Stack Developer') 
    : (profile?.roleEn || 'Full-Stack Developer');

  const location = profile?.highlight2ValueId || 'Bogor, Indonesia';

  // Featured Project derived data
  const projectTitle = featuredProject
    ? (language === 'id' ? (featuredProject.titleId || featuredProject.titleEn) : (featuredProject.titleEn || featuredProject.titleId))
    : (language === 'id' ? 'Sistem Manajemen Portofolio Terpadu' : 'Integrated Portfolio Ecosystem');

  const projectDesc = featuredProject
    ? (language === 'id' 
        ? (featuredProject.shortDescriptionId || featuredProject.shortDescriptionEn || featuredProject.fullDescriptionId) 
        : (featuredProject.shortDescriptionEn || featuredProject.shortDescriptionId || featuredProject.fullDescriptionEn))
    : (language === 'id'
        ? 'Aplikasi web modern berkinerja tinggi dengan Next.js 15, waktu muat secepat kilat, dan desain responsif di semua perangkat.'
        : 'High-performance modern web application built with Next.js 15, sub-second response times, and zero layout shift.');

  const projectTechs = featuredProject?.technologies && featuredProject.technologies.length > 0
    ? featuredProject.technologies
    : ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Firebase'];

  const summarySnippet = `// Profil Pengembang Web
const Profil = {
  nama: "${name}",
  peran: "${role}",
  domisili: "${location}",
  spesialisasi: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS"],
  status: "Siap Menerima Proyek & Kolaborasi 🚀"
};`;

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summarySnippet);
      setCopied(true);
      play('success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const stackPills = [
    { label: 'Next.js 15', icon: '▲' },
    { label: 'React 19', icon: '⚛' },
    { label: 'TypeScript', icon: 'TS' },
    { label: 'Tailwind CSS', icon: '🎨' },
    { label: 'Firebase', icon: '🔥' },
    { label: 'REST API', icon: '⚡' },
  ];

  return (
    <div className="w-full font-sans text-slate-200">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* Left Column: Welcoming Intro & Developer Bio (7 Cols on desktop, 6 on tablet) */}
        <div className="md:col-span-6 lg:col-span-7 space-y-5">
          
          {/* Friendly Status Pill */}
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-primary/30 text-xs text-slate-200 shadow-[0_0_20px_rgba(59,130,246,0.15)] backdrop-blur-md">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="text-emerald-400 font-semibold text-xs">
              {language === 'id' ? 'Siap Kerja & Terima Proyek Web' : 'Available for Work & Web Projects'}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400 flex items-center gap-1 text-[11px]">
              <MapPin className="w-3 h-3 text-sky-400" />
              {location}
            </span>
          </div>

          {/* Welcoming Headline */}
          <div className="space-y-3">
            <div className="text-xs sm:text-sm text-sky-400 font-medium flex items-center gap-2">
              <span className="text-emerald-400 font-bold">●</span>
              <span>{language === 'id' ? 'Halo! Selamat Datang di Portofolio Saya' : 'Hello! Welcome to My Portfolio'}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight font-sans">
              <span className="text-white drop-shadow-[0_0_25px_rgba(255,255,255,0.15)]">
                {name}
              </span>
            </h1>

            {/* Typewriter Role Prompt */}
            <div className="flex items-center gap-2 text-lg sm:text-xl text-sky-400 font-semibold min-h-[38px] bg-slate-900/60 border border-sky-500/20 px-4 py-1.5 rounded-xl w-fit backdrop-blur-sm">
              <span className="text-slate-400 text-sm font-normal">
                {language === 'id' ? 'Fokus Keahlian:' : 'Specialization:'}
              </span>
              <span className="text-white font-bold drop-shadow-[0_0_12px_rgba(255,255,255,0.3)]">
                {displayText}
              </span>
              <span className="w-2 h-5 bg-primary animate-pulse inline-block rounded-xs shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
            </div>
          </div>

          {/* Bio Description Box */}
          <div className="relative rounded-xl p-4 sm:p-5 bg-slate-950/70 border border-slate-800/90 border-l-4 border-l-primary shadow-inner">
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              {language === 'id' 
                ? (profile?.heroSubtitleId || 'Membangun aplikasi web modern berkinerja tinggi, sistem terukur yang mudah digunakan, dan pengalaman antarmuka yang ramah bagi pengguna.') 
                : (profile?.heroSubtitleEn || 'Building modern, high-performance web applications, scalable systems, and intuitive user experiences crafted for everyday users.')}
            </p>
          </div>

          {/* Action Buttons: Clear, Intuitive, and Welcoming */}
          <div className="flex flex-wrap gap-3.5 pt-2">
            <Button
              asChild
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-sans font-bold tracking-normal rounded-xl border border-primary/60 shadow-[0_0_25px_rgba(59,130,246,0.35)] transition-all hover:scale-[1.02] active:scale-[0.98] h-11 px-5 text-sm"
              onClick={() => play('click')}
            >
              <Link href="#portfolio" className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-white" />
                <span>{language === 'id' ? 'Lihat Portofolio Proyek' : 'Explore Portfolio Projects'}</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>
            </Button>

            {cvUrl ? (
              <Button
                asChild
                variant="outline"
                className="border-slate-700 bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-sans font-semibold rounded-xl transition-all hover:border-emerald-400/50 hover:text-emerald-300 h-11 px-5 text-sm"
                onClick={() => play('click')}
              >
                <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>{language === 'id' ? 'Unduh CV / Resume' : 'Download Resume'}</span>
                </a>
              </Button>
            ) : (
              <Button
                asChild
                variant="outline"
                className="border-slate-700 bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-sans font-semibold rounded-xl transition-all hover:border-sky-400/50 hover:text-sky-300 h-11 px-5 text-sm"
                onClick={() => play('click')}
              >
                <Link href="#contact" className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-sky-400" />
                  <span>{language === 'id' ? 'Hubungi Saya' : 'Contact Me'}</span>
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Showcase Card (5 Cols on desktop, 6 on tablet) */}
        <div className="md:col-span-6 lg:col-span-5">
          <div className="rounded-2xl border border-primary/30 bg-slate-950/95 shadow-[0_0_35px_rgba(0,0,0,0.9),0_0_25px_rgba(59,130,246,0.15)] overflow-hidden relative backdrop-blur-xl">
            
            {/* Top Bar with Clear Human Tabs */}
            <div className="bg-slate-900/90 px-4 py-3 border-b border-slate-800 flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                <span className="text-xs text-slate-300 font-sans font-semibold ml-2">
                  {activeTab === 'project' 
                    ? (language === 'id' ? 'Karya Pilihan' : 'Featured Project')
                    : activeTab === 'profile' 
                      ? (language === 'id' ? 'Ringkasan Profil' : 'Profile Summary')
                      : (language === 'id' ? 'Teknologi Utama' : 'Core Technologies')}
                </span>
              </div>

              {/* Tab Switcher */}
              <div className="flex items-center bg-slate-950/80 border border-slate-800 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => { setActiveTab('project'); play('click'); }}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'project' 
                      ? 'bg-primary text-primary-foreground shadow-sm' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{language === 'id' ? 'Karya' : 'Work'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('profile'); play('click'); }}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'profile' 
                      ? 'bg-primary text-primary-foreground shadow-sm' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <UserCheck className="w-3 h-3" />
                  <span>{language === 'id' ? 'Profil' : 'Profile'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('skills'); play('click'); }}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'skills' 
                      ? 'bg-primary text-primary-foreground shadow-sm' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>{language === 'id' ? 'Skill' : 'Skills'}</span>
                </button>
              </div>
            </div>

            {/* Window Content */}
            <div className="p-5 space-y-4 text-xs relative">
              {activeTab === 'project' ? (
                <div className="space-y-3.5">
                  {/* Status Bar */}
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800/80">
                    <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span>{language === 'id' ? 'Website Siap Diakses' : 'Live & In Production'}</span>
                    </span>
                    <span className="text-amber-400 font-bold flex items-center gap-1 text-[11px] bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>{language === 'id' ? 'KARYA UNGGULAN' : 'FEATURED WORK'}</span>
                    </span>
                  </div>

                  {/* Project Screenshot Viewport */}
                  {featuredProject?.imageUrl && (
                    <div 
                      onClick={() => { play('modal'); setIsProjectModalOpen(true); }}
                      className="relative aspect-video w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-900 group/screen cursor-pointer shadow-md hover:border-primary/60 transition-colors"
                      title={language === 'id' ? 'Klik untuk melihat detail proyek lengkap' : 'Click to view full project details'}
                    >
                      <img
                        src={featuredProject.imageUrl}
                        alt={projectTitle}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover/screen:scale-105"
                      />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-950/85 border border-slate-700 text-[10px] text-slate-300 font-medium">
                        {featuredProject.type === 'web' 
                          ? (language === 'id' ? 'Aplikasi Web' : 'Web App')
                          : (featuredProject.type || 'Proyek')}
                      </div>
                      {featuredProject.impactStats && (
                        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-500/30 text-[10px] text-emerald-300 font-semibold">
                          {featuredProject.impactStats}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Title & Description */}
                  <div className="space-y-1.5">
                    <h3 
                      onClick={() => { play('modal'); setIsProjectModalOpen(true); }}
                      className="text-base sm:text-lg font-bold text-white tracking-tight cursor-pointer hover:text-primary transition-colors flex items-center justify-between group/title"
                      title={language === 'id' ? 'Klik untuk melihat detail' : 'Click to view details'}
                    >
                      <span>{projectTitle}</span>
                      <ArrowRight className="w-4 h-4 text-primary opacity-0 group-hover/title:opacity-100 transition-opacity" />
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans line-clamp-2">
                      {projectDesc}
                    </p>
                  </div>

                  {/* Technology Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {projectTechs.slice(0, 5).map((tech, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2.5 py-0.5 rounded-md bg-slate-900 text-sky-300 border border-slate-800 font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Project Action Links: Clear & Accessible */}
                  <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => { play('modal'); setIsProjectModalOpen(true); }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-sky-300 transition-colors group/lnk cursor-pointer py-1"
                    >
                      <span>{language === 'id' ? 'Pelajari Studi Kasus' : 'Explore Case Study'}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/lnk:translate-x-1" />
                    </button>

                    {featuredProject?.demoUrl && (
                      <a
                        href={featuredProject.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => play('click')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30"
                      >
                        <span>{language === 'id' ? 'Buka Demo Website' : 'Open Live Demo'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ) : activeTab === 'profile' ? (
                <>
                  {/* Human-Friendly Profile Highlights */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-900/70 border border-emerald-500/30 shadow-xs">
                      <div className="text-slate-400 text-[11px] font-medium flex items-center justify-between">
                        <span>{language === 'id' ? 'STATUS KERJA' : 'WORK STATUS'}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      </div>
                      <div className="text-emerald-300 font-bold mt-1 text-xs sm:text-sm">
                        {language === 'id' ? 'Tersedia untuk Kerja' : 'Open for Hire'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-900/70 border border-sky-500/30 shadow-xs">
                      <div className="text-slate-400 text-[11px] font-medium flex items-center justify-between">
                        <span>{language === 'id' ? 'DOMISILI' : 'LOCATION'}</span>
                        <MapPin className="w-3.5 h-3.5 text-sky-400" />
                      </div>
                      <div className="text-white font-bold mt-1 text-xs sm:text-sm truncate">
                        {location}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-900/70 border border-purple-500/30 shadow-xs">
                      <div className="text-slate-400 text-[11px] font-medium flex items-center justify-between">
                        <span>{language === 'id' ? 'PENDIDIKAN' : 'EDUCATION'}</span>
                        <GraduationCap className="w-3.5 h-3.5 text-purple-400" />
                      </div>
                      <div className="text-purple-200 font-bold mt-1 text-xs truncate">
                        SMK Wikrama Bogor
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-900/70 border border-amber-500/30 shadow-xs">
                      <div className="text-slate-400 text-[11px] font-medium flex items-center justify-between">
                        <span>{language === 'id' ? 'ZONA WAKTU' : 'TIME ZONE'}</span>
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                      </div>
                      <div className="text-amber-300 font-bold mt-1 text-xs">
                        {localTime || 'WIB (GMT+7)'}
                      </div>
                    </div>
                  </div>

                  {/* Quality Commitment Box */}
                  <div className="space-y-1.5 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                    <div className="flex justify-between text-xs text-slate-300 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                        <span>{language === 'id' ? 'Kualitas & Kinerja Web' : 'Web Quality & Performance'}</span>
                      </span>
                      <span className="text-emerald-400 font-bold">100% Optimal</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {language === 'id'
                        ? 'Memastikan setiap website bebas kedipan tata letak (CLS 0.000), cepat dimuat, dan mudah diakses di smartphone maupun desktop.'
                        : 'Ensuring zero layout shifts (CLS 0.000), fast load speeds, and intuitive access on mobile and desktop.'}
                    </p>
                  </div>

                  {/* Core Focus Tags */}
                  <div className="pt-2 border-t border-slate-800/80 space-y-2">
                    <div className="text-xs text-slate-300 font-semibold">
                      {language === 'id' ? 'Fokus Pengembangan Utama:' : 'Core Development Focus:'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {stackPills.map((pill) => (
                        <span
                          key={pill.label}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-center gap-1.5"
                        >
                          <span className="text-primary text-[11px]">{pill.icon}</span>
                          <span>{pill.label}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                /* Skills & Overview Tab */
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between text-xs text-slate-300 border-b border-slate-800 pb-2">
                    <span className="flex items-center gap-1.5 text-sky-400 font-semibold">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{language === 'id' ? 'Ringkasan Keahlian' : 'Skills Overview'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition-colors text-xs cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">{language === 'id' ? 'Tersalin!' : 'Copied!'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{language === 'id' ? 'Salin Info' : 'Copy Info'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                      <div className="text-primary font-bold text-xs">Frontend Modern</div>
                      <div className="text-[11px] text-slate-400">Next.js 15, React 19, Tailwind CSS, TypeScript</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                      <div className="text-emerald-400 font-bold text-xs">Backend & Database</div>
                      <div className="text-[11px] text-slate-400">Firebase Firestore, Cloud Functions, RESTful API</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                      <div className="text-amber-400 font-bold text-xs">Antarmuka Responsif</div>
                      <div className="text-[11px] text-slate-400">Mobile First, Zero CLS, UI/UX Ramah Pengguna</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                      <div className="text-purple-400 font-bold text-xs">Manajemen Proyek</div>
                      <div className="text-[11px] text-slate-400">Git GitHub, Kolaborasi Tim, Dokumentasi Lengkap</div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-xs text-slate-300 text-center">
                    {language === 'id' 
                      ? '💡 Terbuka untuk magang industri, posisi full-time, maupun proyek freelance.' 
                      : '💡 Open for internships, full-time engineering roles, and freelance projects.'}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Thematic Project Detail Pop-up Modal */}
      {featuredProject && (
        <ProjectDetailModal
          project={featuredProject}
          isOpen={isProjectModalOpen}
          onClose={() => setIsProjectModalOpen(false)}
          language={language}
          currentTheme="dark"
        />
      )}
    </div>
  );
};
