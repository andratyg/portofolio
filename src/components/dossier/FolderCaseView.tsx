"use client";

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { DossierTabId } from '@/types/dossier';
import { FolderTab } from './FolderTab';
import { FolderDeckView } from './FolderDeckView';
import { StampBadge } from '@/components/common/StampBadge';
import { DOSSIER_DATA } from '@/data/dossierData';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Shield, FileCheck, Terminal, FolderOpen, AlertCircle, Sparkles } from 'lucide-react';
import { AboutSection } from '@/components/sections/AboutSection';
import { SkillsSection } from '@/components/sections/SkillsSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { CertificatesSection } from '@/components/sections/CertificatesSection';
import { InterestsSection } from '@/components/sections/InterestsSection';
import { ContactSection } from '@/components/sections/ContactSection';

interface FolderCaseViewProps {
  initialTab?: DossierTabId;
  children?: React.ReactNode | ((activeTab: DossierTabId) => React.ReactNode);
  className?: string;
  onTabChange?: (tab: DossierTabId) => void;
}

export const FolderCaseView: React.FC<FolderCaseViewProps> = ({
  initialTab = 'about',
  children,
  className,
  onTabChange,
}) => {
  const [activeTab, setActiveTab] = useState<DossierTabId>(initialTab);
  const { language } = useLanguage();
  const profile = DOSSIER_DATA.profile;

  React.useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '') as DossierTabId;
      if (['about', 'skills', 'projects', 'certificates', 'interests', 'contact'].includes(hash)) {
        setActiveTab(hash);
        onTabChange?.(hash);
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [onTabChange]);

  const handleSelectTab = (tab: DossierTabId) => {
    setActiveTab(tab);
    window.location.hash = tab;
    onTabChange?.(tab);
  };

  const tabs: Array<{
    id: DossierTabId;
    code: string;
    labelId: string;
    labelEn: string;
    badge?: string;
  }> = [
    { id: 'about', code: 'SEC-01', labelId: 'Biodata Subjek', labelEn: 'Subject Dossier', badge: 'BIO' },
    { id: 'skills', code: 'SEC-02', labelId: 'Matriks Keahlian', labelEn: 'Skill Evaluation', badge: 'SKL' },
    { id: 'projects', code: 'SEC-03', labelId: 'Bukti Kasus', labelEn: 'Case Evidence', badge: 'PRJ' },
    { id: 'certificates', code: 'SEC-04', labelId: 'Kredensial Resmi', labelEn: 'Credentials', badge: 'CRT' },
    { id: 'interests', code: 'SEC-05', labelId: 'Aktivitas Lapangan', labelEn: 'Field Snaps', badge: 'INT' },
    { id: 'contact', code: 'SEC-06', labelId: 'Disposisi Pesan', labelEn: 'Dispatch Wire', badge: 'COM' },
  ];

  return (
    <div className={cn("w-full max-w-6xl mx-auto py-6 sm:py-10 px-2 sm:px-4", className)}>
      {/* Outer Manila Folder Case Frame */}
      <div className="relative rounded-t-xl rounded-b-lg bg-[#ded0b3] border-4 border-[#bca883] p-2.5 sm:p-5 shadow-[0_24px_60px_-10px_rgba(50,35,20,0.35),0_4px_16px_rgba(0,0,0,0.1)]">
        
        {/* Top Folder Header Telemetry & Classification Bar */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 mb-2 border-b-2 border-amber-950/20 font-mono">
          <div className="flex items-start sm:items-center gap-3">
            {/* Manila Folder Icon & Case ID */}
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xs bg-[#c9b48e] border-2 border-[#8f754d] flex items-center justify-center shrink-0 shadow-inner">
              <FolderOpen className="w-5 h-5 sm:w-6 sm:h-6 text-[#45331e]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-black tracking-wider text-[#2e2316] uppercase">
                  CASE NO: {profile.fileReference}
                </span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 bg-red-700/10 text-red-800 border border-red-700/40 rounded-xs">
                  {profile.clearanceLevel}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#5c4a35] font-semibold tracking-tight mt-0.5">
                SUBJEK: <strong className="text-[#1f170e] font-black">{profile.name}</strong> · {profile.station}
              </p>
            </div>
          </div>

          {/* Right Status Stamps */}
          <div className="flex items-center gap-2.5 self-end md:self-center">
            <span className="hidden sm:inline-flex text-[10px] font-bold text-[#6d573d] uppercase tracking-widest">
              DOC STATUS:
            </span>
            <StampBadge text="VERIFIED" subtext="NAT-2026" variant="red" size="sm" rotation={-4} />
            <StampBadge text="AUTHENTIC" variant="blue" size="sm" rotation={3} className="hidden sm:inline-flex" />
          </div>
        </div>

        {/* Folder Tabs Navigation Row */}
        <div 
          className="relative z-20 flex items-end gap-1 sm:gap-2 overflow-x-auto no-scrollbar pt-2 px-1 -mb-[2px]"
          role="tablist"
          aria-label="Dossier Sections"
        >
          {tabs.map((tab) => (
            <FolderTab
              key={tab.id}
              id={tab.id}
              label={language === 'id' ? tab.labelId : tab.labelEn}
              code={tab.code}
              active={activeTab === tab.id}
              onClick={() => handleSelectTab(tab.id)}
              badge={tab.badge}
            />
          ))}
        </div>

        {/* Paper Deck Container */}
        <FolderDeckView activeTab={activeTab}>
          {typeof children === 'function'
            ? children(activeTab)
            : children || (
                activeTab === 'about' ? <AboutSection /> :
                activeTab === 'skills' ? <SkillsSection /> :
                activeTab === 'projects' ? <ProjectsSection /> :
                activeTab === 'certificates' ? <CertificatesSection /> :
                activeTab === 'interests' ? <InterestsSection /> :
                <ContactSection />
              )}
        </FolderDeckView>

        {/* Dossier Bottom Footer Bar */}
        <div className="mt-4 pt-3 border-t border-amber-950/20 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-[#5c4a35] gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>PORTAL REGISTRY: <strong>naraandratyaga.my.id</strong></span>
          </div>
          <div className="flex items-center gap-4 text-[10px] uppercase font-bold tracking-wider">
            <span>SEKTOR: PPLG WIKRAMA</span>
            <span>ENKRIPSI: TLS 1.3 / NEXT-15</span>
          </div>
        </div>
      </div>
    </div>
  );
};
