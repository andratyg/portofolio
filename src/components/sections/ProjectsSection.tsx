"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { ProjectDetailModal } from '@/components/common/ProjectDetailModal';
import { Project } from '@/lib/types';
import { DOSSIER_DATA } from '@/data/dossierData';
import { TapeStrip } from '@/components/common/TapeStrip';
import { PaperClip } from '@/components/common/PaperClip';
import { StampBadge } from '@/components/common/StampBadge';
import { ExternalLink, Github, FolderGit2, AlertCircle, CheckCircle2, FileSearch, Eye, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export const ProjectsSection: React.FC = () => {
  const { language } = useLanguage();
  const { play } = useAudioFX();
  const { projects: storeProjects, isLoading } = useProjectStore();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Pagination configuration (max 4 comprehensive dossier cases per sheet)
  const PROJECTS_PER_PAGE = 4;
  const [currentPage, setCurrentPage] = useState(1);

  // Use live Firestore projects if available, otherwise fallback to rich dossier seed data
  const hasStoreProjects = storeProjects && storeProjects.length > 0;
  const allProjects = hasStoreProjects ? storeProjects : DOSSIER_DATA.projects;
  const totalProjects = allProjects.length;
  const totalPages = Math.ceil(totalProjects / PROJECTS_PER_PAGE);

  const validCurrentPage = Math.max(1, Math.min(currentPage, totalPages || 1));
  const startIndex = (validCurrentPage - 1) * PROJECTS_PER_PAGE;
  const endIndex = Math.min(startIndex + PROJECTS_PER_PAGE, totalProjects);

  const paginatedProjects = hasStoreProjects 
    ? storeProjects.slice(startIndex, endIndex)
    : DOSSIER_DATA.projects.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    play('tab');
    setCurrentPage(page);
    const topEl = document.getElementById('dossier-projects-top');
    if (topEl) {
      topEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectProject = (project: Project) => {
    play('modal');
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8 text-stone-900 font-sans">
      {/* Header Document Sheet Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-stone-800/20">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-amber-900 font-black uppercase tracking-wider mb-1">
            <span className="w-2.5 h-2.5 bg-amber-800 rounded-xs inline-block" />
            <span>RECORD // SEC-03</span>
            <span>·</span>
            <span>CASE EVIDENCE &amp; FIELD OPERATIONS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-900 font-mono uppercase">
            {language === 'id' ? 'LAMPIRAN BUKTI KASUS PROYEK' : 'CASE EVIDENCE PORTFOLIO'}
          </h2>
          <p className="text-xs sm:text-sm font-mono text-stone-600 mt-0.5">
            {language === 'id'
              ? 'Arsip investigasi implementasi proyek, resolusi masalah teknis, & bukti operasional live'
              : 'Field evidence archives documenting technical challenges, solutions, and production deployments'}
          </p>
        </div>

        {/* Top Right Stamp */}
        <div className="flex items-center gap-3">
          <StampBadge text="CONFIDENTIAL" subtext="EVIDENCE LOGS" variant="red" size="sm" rotation={-6} />
        </div>
      </div>

      {/* Top anchor for smooth pagination scroll */}
      <div id="dossier-projects-top" className="scroll-mt-8" />

      {/* Projects Case Evidence Cards Stack */}
      <div className="space-y-8">
        {hasStoreProjects ? (
          // Render Live Projects from Firestore (Paginated)
          (paginatedProjects as Project[]).map((project, index) => {
            const actualIndex = startIndex + index;
            const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
            const shortDesc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);
            const fullDesc = language === 'id' ? (project.fullDescriptionId || project.fullDescriptionEn) : (project.fullDescriptionEn || project.fullDescriptionId);
            const caseNumber = `CASE-00${actualIndex + 1}`;
            const classification = project.type ? `CLASSIFIED // ${project.type.toUpperCase()}` : 'FULL-STACK SYSTEMS';
            const impactStats = project.impactStats?.trim();

            return (
              <div
                key={project.id || index}
                id={`case-${project.id}`}
                className="relative p-5 sm:p-7 rounded-xs bg-white border-2 border-stone-800/20 shadow-[0_8px_25px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.1)] transition-all"
              >
                {/* Corner Tape Strip on alternate cards */}
                {index % 2 === 0 ? (
                  <TapeStrip position="top-right" width="w-24" />
                ) : (
                  <PaperClip position="top-left" variant="brass" size="sm" />
                )}

                {/* Case File Header Strip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b border-stone-300 font-mono">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-xs bg-stone-900 text-stone-100 font-black text-xs">
                      {caseNumber}
                    </span>
                    <span className="text-xs font-bold text-amber-900 uppercase">
                      {classification}
                    </span>
                    <span className="text-xs text-stone-400">·</span>
                    <span className="text-xs font-semibold text-stone-600 uppercase">
                      STATUS: VERIFIED PRODUCTION
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded-xs border border-emerald-800/40 text-emerald-800 bg-emerald-50">
                      LIVE DEPLOYED
                    </span>
                  </div>
                </div>

                {/* Title & Short Description */}
                <div className="mb-5">
                  <h3 
                    onClick={() => handleSelectProject(project)}
                    className="font-mono text-xl sm:text-2xl font-black uppercase text-stone-900 hover:text-red-700 cursor-pointer transition-colors leading-tight"
                  >
                    {title}
                  </h3>
                  <p className="text-sm text-stone-700 leading-relaxed mt-1">
                    {shortDesc}
                  </p>
                </div>

                {/* Case File Evidence Grid (Photo Exhibit + Problem/Solution Narrative) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-5 items-start">
                  {/* Left Column: Photographic Evidence Exhibit */}
                  <div className="lg:col-span-5">
                    <div 
                      onClick={() => handleSelectProject(project)}
                      className="relative p-2.5 pb-5 bg-stone-100 border border-stone-300 shadow-xs rounded-xs transform -rotate-1 hover:rotate-0 transition-transform duration-300 cursor-pointer group"
                      title={language === 'id' ? 'Klik untuk melihat detail berkas proyek' : 'Click to inspect case file'}
                    >
                      <div className="relative aspect-16/10 w-full bg-stone-200 overflow-hidden border border-stone-300 rounded-xs">
                        <Image
                          src={project.imageUrl || '/media/projects/case-001.png'}
                          alt={title}
                          fill
                          loading="lazy"
                          sizes="(max-width: 768px) 100vw, 380px"
                          className="object-cover contrast-[1.05] sepia-[0.06] group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                        
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-mono text-xs font-bold gap-1.5">
                          <Eye className="w-4 h-4" />
                          <span>{language === 'id' ? 'INSPEKSI BUKTI' : 'INSPECT EXHIBIT'}</span>
                        </div>

                        <span className="absolute bottom-1.5 left-2 font-mono text-[9px] font-black uppercase text-white bg-black/70 px-1.5 py-0.5 rounded-xs">
                          EVIDENCE PHOTOGRAPH
                        </span>
                      </div>
                      <div className="mt-2 text-center font-mono text-[10px] text-stone-600 font-bold uppercase tracking-wider">
                        EXHIBIT REF: {caseNumber} {"//"} CLICK TO INSPECT
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Narrative Analysis */}
                  <div className="lg:col-span-7 space-y-3 font-mono text-xs">
                    <div className="p-3.5 rounded-xs bg-stone-50 border border-stone-200">
                      <span className="font-bold text-stone-900 uppercase tracking-wider block mb-1">
                        [CATATAN TEKNIS DOKUMEN]:
                      </span>
                      <p className="font-sans text-xs text-stone-800 leading-relaxed line-clamp-4">
                        {fullDesc || shortDesc}
                      </p>
                    </div>

                    {impactStats && (
                      <div className="p-3.5 rounded-xs bg-emerald-50/60 border border-emerald-200/80">
                        <span className="font-bold text-emerald-900 uppercase tracking-wider block mb-1">
                          [METRIK HASIL &amp; DAMPAK]:
                        </span>
                        <p className="font-sans text-xs text-emerald-950 font-bold leading-relaxed">
                          {impactStats}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tech Stack Evidence Chips */}
                <div className="mb-5">
                  <span className="font-mono text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-2">
                    EVIDENCE TECH STACK:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(project.technologies || []).map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-xs px-2.5 py-1 rounded-xs bg-stone-100 border border-stone-300 text-stone-800 font-semibold"
                      >
                        #{tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Metrics & Dispatch Action Links */}
                <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {impactStats && (
                    <div className="font-mono text-xs text-stone-600 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                      <span>
                        IMPACT: <strong className="text-stone-900">{impactStats}</strong>
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2.5 font-mono text-xs sm:ml-auto">
                    <button
                      onClick={() => handleSelectProject(project)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-stone-900 hover:bg-stone-800 text-white font-bold transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{language === 'id' ? 'Buka Berkas Kasus' : 'Inspect Case File'}</span>
                    </button>

                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => play('click')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-blue-700 hover:bg-blue-800 text-white font-bold transition-colors"
                      >
                        <span>{language === 'id' ? 'Live Demo' : 'Live Demo'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => play('click')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-900 font-bold transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>Source</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          // Fallback to static rich dossier projects (Paginated)
          (paginatedProjects as typeof DOSSIER_DATA.projects).map((project, index) => {
            const actualIndex = startIndex + index;
            const projectObj: Project = {
              id: project.id,
              imageUrl: project.imageUrl,
              titleId: project.titleId,
              titleEn: project.titleEn,
              shortDescriptionId: project.shortDescriptionId,
              shortDescriptionEn: project.shortDescriptionEn,
              fullDescriptionId: `${project.problemId}\n\n${project.solutionId}`,
              fullDescriptionEn: `${project.problemEn}\n\n${project.solutionEn}`,
              type: 'web',
              technologies: project.technologies,
              demoUrl: project.demoUrl,
              githubUrl: project.githubUrl,
              impactStats: project.impactMetrics,
              featured: true,
            };

            return (
              <div
                key={project.id}
                id={project.id}
                className="relative p-5 sm:p-7 rounded-xs bg-white border-2 border-stone-800/20 shadow-[0_8px_25px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.1)] transition-all"
              >
                {index % 2 === 0 ? (
                  <TapeStrip position="top-right" width="w-24" />
                ) : (
                  <PaperClip position="top-left" variant="brass" size="sm" />
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b border-stone-300 font-mono">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-xs bg-stone-900 text-stone-100 font-black text-xs">
                      {project.caseNumber}
                    </span>
                    <span className="text-xs font-bold text-amber-900 uppercase">
                      CLASSIFICATION: {project.classification}
                    </span>
                    <span className="text-xs text-stone-400">·</span>
                    <span className="text-xs font-semibold text-stone-600 uppercase">
                      YEAR: {project.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded-xs border border-emerald-800/40 text-emerald-800 bg-emerald-50">
                      {project.statusBadge}
                    </span>
                  </div>
                </div>

                <div className="mb-5">
                  <h3 
                    onClick={() => handleSelectProject(projectObj)}
                    className="font-mono text-xl sm:text-2xl font-black uppercase text-stone-900 hover:text-red-700 cursor-pointer transition-colors"
                  >
                    {language === 'id' ? project.titleId : project.titleEn}
                  </h3>
                  <p className="text-sm text-stone-700 leading-relaxed mt-1">
                    {language === 'id' ? project.shortDescriptionId : project.shortDescriptionEn}
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-5 items-start">
                  <div className="lg:col-span-4">
                    <div 
                      onClick={() => handleSelectProject(projectObj)}
                      className="relative p-2.5 pb-5 bg-stone-100 border border-stone-300 shadow-xs rounded-xs transform -rotate-1 hover:rotate-0 transition-transform duration-300 cursor-pointer group"
                    >
                      <div className="relative aspect-16/10 w-full bg-stone-200 overflow-hidden border border-stone-300 rounded-xs">
                        <Image
                          src={project.imageUrl || '/media/projects/case-001.png'}
                          alt={language === 'id' ? project.titleId : project.titleEn}
                          fill
                          loading="lazy"
                          sizes="(max-width: 768px) 100vw, 320px"
                          className="object-cover contrast-[1.05] sepia-[0.06] group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                        <span className="absolute bottom-1.5 left-2 font-mono text-[9px] font-black uppercase text-white bg-black/70 px-1.5 py-0.2 rounded-xs">
                          EVIDENCE PHOTOGRAPH
                        </span>
                      </div>
                      <div className="mt-2 text-center font-mono text-[10px] text-stone-600 font-bold uppercase tracking-wider">
                        EXHIBIT REF: {project.caseNumber} {"//"} CLICK TO INSPECT
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-8 space-y-3 font-mono text-xs">
                    <div className="p-3.5 rounded-xs bg-red-50/60 border border-red-200/80">
                      <span className="font-bold text-red-900 uppercase tracking-wider block mb-1">
                        [IDENTIFIKASI MASALAH]:
                      </span>
                      <p className="font-sans text-xs text-stone-800 leading-relaxed">
                        {language === 'id' ? project.problemId : project.problemEn}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xs bg-emerald-50/60 border border-emerald-200/80">
                      <span className="font-bold text-emerald-900 uppercase tracking-wider block mb-1">
                        [SOLUSI TEKNIS IMPLEMENTASI]:
                      </span>
                      <p className="font-sans text-xs text-stone-800 leading-relaxed">
                        {language === 'id' ? project.solutionId : project.solutionEn}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-5">
                  <span className="font-mono text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-2">
                    EVIDENCE TECH STACK:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-xs px-2.5 py-1 rounded-xs bg-stone-100 border border-stone-300 text-stone-800 font-semibold"
                      >
                        #{tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="font-mono text-xs text-stone-600 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                    <span>
                      IMPACT: <strong className="text-stone-900">{project.impactMetrics}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 font-mono text-xs">
                    <button
                      onClick={() => handleSelectProject(projectObj)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-stone-900 hover:bg-stone-800 text-white font-bold transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{language === 'id' ? 'Buka Berkas Kasus' : 'Inspect Case File'}</span>
                    </button>

                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-blue-700 hover:bg-blue-800 text-white font-bold transition-colors"
                      >
                        <span>{language === 'id' ? 'Live Demo' : 'Live Demo'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-900 font-bold transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>Source</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Tactical Dossier Pagination Controller */}
      {totalPages > 1 && (
        <div className="p-4 sm:p-5 rounded-xs bg-[#f4ece0] border-2 border-stone-800/25 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
          {/* Index summary */}
          <div className="flex items-center gap-2 text-stone-700">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-800 shrink-0" />
            <span className="font-bold uppercase tracking-wider">
              {language === 'id'
                ? `BERKAS KASUS ${startIndex + 1} - ${endIndex} DARI TOTAL ${totalProjects} PROYEK`
                : `CASE EXHIBITS ${startIndex + 1} - ${endIndex} OF ${totalProjects} PROJECTS`}
            </span>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
            <button
              type="button"
              onClick={() => handlePageChange(validCurrentPage - 1)}
              disabled={validCurrentPage === 1}
              className={cn(
                "px-3 py-1.5 rounded-xs border font-bold uppercase transition-all flex items-center gap-1 cursor-pointer",
                validCurrentPage === 1
                  ? "opacity-40 cursor-not-allowed border-stone-300 text-stone-400 bg-stone-200"
                  : "bg-white border-stone-800/30 text-stone-900 hover:bg-stone-900 hover:text-stone-100 shadow-2xs"
              )}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{language === 'id' ? 'SEBELUMNYA' : 'PREV'}</span>
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => handlePageChange(page)}
                  className={cn(
                    "w-8 h-8 rounded-xs border font-bold transition-all cursor-pointer flex items-center justify-center",
                    validCurrentPage === page
                      ? "bg-stone-900 text-stone-100 border-stone-950 shadow-xs font-black"
                      : "bg-white text-stone-700 border-stone-300 hover:bg-stone-200"
                  )}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handlePageChange(validCurrentPage + 1)}
              disabled={validCurrentPage === totalPages}
              className={cn(
                "px-3 py-1.5 rounded-xs border font-bold uppercase transition-all flex items-center gap-1 cursor-pointer",
                validCurrentPage === totalPages
                  ? "opacity-40 cursor-not-allowed border-stone-300 text-stone-400 bg-stone-200"
                  : "bg-white border-stone-800/30 text-stone-900 hover:bg-stone-900 hover:text-stone-100 shadow-2xs"
              )}
            >
              <span>{language === 'id' ? 'BERIKUTNYA' : 'NEXT'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Full Modal Inspection for Project Case File (Identical to other themes) */}
      <ProjectDetailModal
        project={selectedProject}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        language={language}
        currentTheme="dossier"
      />
    </div>
  );
};
