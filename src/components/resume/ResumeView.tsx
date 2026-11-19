"use client";

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useToast } from '@/hooks/use-toast';
import { 
  Printer, 
  Download, 
  ArrowLeft, 
  Globe, 
  Mail, 
  Phone, 
  MapPin, 
  Linkedin, 
  Github, 
  ExternalLink,
  Briefcase,
  GraduationCap,
  Award,
  Code2,
  Check,
  Sparkles
} from 'lucide-react';
import { ProfileData, Project, Certificate, Experience, TechSkill } from '@/lib/types';

interface ResumeViewProps {
  profile: ProfileData;
  projects: Project[];
  certificates: Certificate[];
  experiences: Experience[];
  techSkills: TechSkill[];
}

type RoleFilter = 'all' | 'frontend' | 'fullstack' | 'backend';

export function ResumeView({
  profile,
  projects,
  certificates,
  experiences,
  techSkills,
}: ResumeViewProps) {
  const { language, setLanguage } = useLanguage();
  const { play } = useAudioFX();
  const { toast } = useToast();
  const [activeFilter, setActiveFilter] = useState<RoleFilter>('all');

  const handlePrint = () => {
    play('click');
    window.print();
  };

  const handleDownloadOriginalPdf = () => {
    play('click');
    if (profile.cvUrl) {
      const link = document.createElement('a');
      link.href = profile.cvUrl;
      link.download = profile.cvFileName || 'CV_Nara_Andra_Tyaga.pdf';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      play('success');
      toast({
        title: language === 'id' ? 'Mengunduh CV Asli...' : 'Downloading Original CV...',
        description: profile.cvFileName || 'Curriculum_Vitae.pdf',
      });
    } else {
      toast({
        variant: 'destructive',
        title: language === 'id' ? 'Berkas PDF Belum Tersedia' : 'PDF File Not Available',
        description: language === 'id' 
          ? 'Dokumen PDF fisik belum diunggah. Anda dapat mencetak versi web ini dengan tombol Cetak ATS.' 
          : 'Physical PDF has not been uploaded yet. You can print this web version via the ATS Print button.',
      });
    }
  };

  // Filtered projects based on active role focus
  const filteredProjects = useMemo(() => {
    return projects
      .filter((p) => p.showInResume !== false)
      .filter((p) => {
        if (activeFilter === 'all') return true;
        const techs = (p.technologies || []).map((t) => t.toLowerCase());
        const type = p.type;
        if (activeFilter === 'frontend') {
          return type === 'ui' || type === 'web' || techs.some((t) => ['react', 'next.js', 'vue', 'tailwind', 'html', 'css'].includes(t));
        }
        if (activeFilter === 'backend') {
          return type === 'backend' || techs.some((t) => ['node', 'express', 'firebase', 'laravel', 'sql', 'api', 'docker'].includes(t));
        }
        if (activeFilter === 'fullstack') {
          return true;
        }
        return true;
      })
      .slice(0, 6);
  }, [projects, activeFilter]);

  // Grouped technical skills
  const categorizedSkills = useMemo(() => {
    const list = techSkills.length > 0 ? techSkills.map((s) => s.name) : [
      'TypeScript', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Tailwind CSS',
      'PHP', 'Laravel', 'Firebase', 'RESTful API', 'Git & GitHub', 'PostgreSQL'
    ];

    return {
      languages: list.filter((s) => /typescript|javascript|php|python|html|css|sql/i.test(s)),
      frameworks: list.filter((s) => /react|next|vue|tailwind|laravel|express/i.test(s)),
      tools: list.filter((s) => !/typescript|javascript|php|python|html|css|sql|react|next|vue|tailwind|laravel|express/i.test(s)),
    };
  }, [techSkills]);

  // Resolved contact data
  const email = profile.resumeEmail || profile.email || 'naraandratyaga@gmail.com';
  const phone = profile.resumePhone || profile.whatsapp || '';
  const location = (language === 'id' ? profile.resumeLocationId : profile.resumeLocationEn) || 
                   (language === 'id' ? profile.highlight2ValueId : profile.highlight2ValueEn) || 
                   'Bogor, Jawa Barat, Indonesia';
  const title = (language === 'id' ? profile.resumeTitleId : profile.resumeTitleEn) || 
                (language === 'id' ? profile.roleId : profile.roleEn) || 
                'Frontend Developer & Fullstack Engineer';
  const summary = (language === 'id' ? profile.resumeSummaryId : profile.resumeSummaryEn) || 
                  (language === 'id' ? profile.aboutMeId : profile.aboutMeEn) || 
                  'Software engineer passionate about building high-performance, beautiful web applications with Next.js, TypeScript, and modern ecosystem.';

  return (
    <div className="min-h-screen bg-muted/40 py-8 sm:py-12 px-3 sm:px-6">
      {/* ─── Screen Controls (Hidden on Print) ────────────────────────── */}
      <div className="print:hidden max-w-4xl mx-auto mb-8 space-y-4">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            onClick={() => play('click')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-card border border-border/80 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted/80 shadow-sm transition-all group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>{language === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}</span>
          </Link>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              onClick={() => {
                const nextLang = language === 'id' ? 'en' : 'id';
                setLanguage(nextLang);
                play('toggle');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-card border border-border/80 text-xs font-bold text-muted-foreground hover:text-foreground shadow-sm transition-all"
              title={language === 'id' ? 'Ganti ke Bahasa Inggris' : 'Switch to Indonesian'}
            >
              <Globe className="h-3.5 w-3.5 text-primary" />
              <span className="uppercase font-mono">{language === 'id' ? 'EN' : 'ID'}</span>
            </button>

            {/* Download Original PDF Button */}
            {profile.cvUrl && (
              <button
                onClick={handleDownloadOriginalPdf}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-card border border-border/80 text-xs font-bold text-foreground hover:bg-muted/80 shadow-sm transition-all"
                title={language === 'id' ? 'Unduh berkas PDF asli yang diunggah' : 'Download uploaded original PDF'}
              >
                <Download className="h-3.5 w-3.5 text-primary" />
                <span className="hidden sm:inline">{language === 'id' ? 'Unduh PDF Asli' : 'Original PDF'}</span>
              </button>
            )}

            {/* Print / Save ATS PDF Button */}
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider shadow-lg shadow-primary/20 hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Printer className="h-4 w-4" />
              <span>{language === 'id' ? 'Cetak / Simpan PDF ATS' : 'Print / Save ATS PDF'}</span>
            </button>
          </div>
        </div>

        {/* Filter and ATS Banner */}
        <div className="p-4 rounded-2xl bg-card border border-border/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-xs font-bold text-foreground">
                {language === 'id' ? 'Format Ramah ATS (Applicant Tracking System)' : 'ATS-Optimized Formatting Active'}
              </p>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {language === 'id'
                ? 'Klik Cetak di atas untuk mengekspor dokumen hitam-putih A4 bersih bebas hambatan scanner robot HR.'
                : 'Click Print above to export clean black-and-white A4 paper free of scanner reading errors.'}
            </p>
          </div>

          {/* Role Focus Filters */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-black uppercase text-muted-foreground mr-1">
              {language === 'id' ? 'Fokus Peran:' : 'Role Focus:'}
            </span>
            {(['all', 'frontend', 'fullstack', 'backend'] as RoleFilter[]).map((filter) => (
              <button
                key={filter}
                onClick={() => {
                  play('tab');
                  setActiveFilter(filter);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeFilter === filter
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted/60 text-muted-foreground hover:text-foreground'
                }`}
              >
                {filter === 'all' ? (language === 'id' ? 'Semua' : 'All') : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── ATS Paper Canvas (A4 Standard Print Layout) ────────────── */}
      <div 
        id="resume-document"
        className="max-w-[850px] mx-auto bg-white text-slate-900 shadow-2xl rounded-2xl p-8 sm:p-14 border border-slate-200 print:shadow-none print:border-none print:p-0 print:m-0 print:w-full print:max-w-none print:rounded-none"
        style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
      >
        {/* Document Header */}
        <header className="border-b-2 border-slate-800 pb-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 uppercase">
              {profile.name || 'Nara Andra Tyaga'}
            </h1>
            <p className="text-sm sm:text-base font-bold text-slate-700 tracking-wide">
              {title}
            </p>
          </div>

          {/* Contact Strip */}
          <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs font-medium text-slate-600">
            {location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <span>{location}</span>
              </span>
            )}
            {email && (
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <a href={`mailto:${email}`} className="hover:underline">{email}</a>
              </span>
            )}
            {phone && (
              <span className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <span>{phone}</span>
              </span>
            )}
            {profile.linkedin && (
              <span className="flex items-center gap-1">
                <Linkedin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  LinkedIn
                </a>
              </span>
            )}
            {profile.github && (
              <span className="flex items-center gap-1">
                <Github className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  GitHub
                </a>
              </span>
            )}
            <span className="flex items-center gap-1">
              <ExternalLink className="h-3.5 w-3.5 text-slate-500 shrink-0" />
              <a href="https://naraandratyaga.my.id" target="_blank" rel="noopener noreferrer" className="hover:underline">
                naraandratyaga.my.id
              </a>
            </span>
          </div>
        </header>

        {/* Section 1: Professional Summary */}
        <section className="mb-6 break-inside-avoid">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2.5">
            {language === 'id' ? 'Ringkasan Profesional' : 'Professional Summary'}
          </h2>
          <p className="text-xs sm:text-[13px] leading-relaxed text-slate-800 text-justify">
            {summary}
          </p>
        </section>

        {/* Section 2: Technical Skills */}
        <section className="mb-6 break-inside-avoid">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2.5">
            {language === 'id' ? 'Keahlian Teknis' : 'Technical Skills'}
          </h2>
          <div className="space-y-1.5 text-xs text-slate-800">
            {categorizedSkills.languages.length > 0 && (
              <div>
                <span className="font-bold text-slate-950">
                  {language === 'id' ? 'Bahasa Pemrograman: ' : 'Languages: '}
                </span>
                <span>{categorizedSkills.languages.join(', ')}</span>
              </div>
            )}
            {categorizedSkills.frameworks.length > 0 && (
              <div>
                <span className="font-bold text-slate-950">
                  {language === 'id' ? 'Framework & Library: ' : 'Frameworks & Libraries: '}
                </span>
                <span>{categorizedSkills.frameworks.join(', ')}</span>
              </div>
            )}
            {categorizedSkills.tools.length > 0 && (
              <div>
                <span className="font-bold text-slate-950">
                  {language === 'id' ? 'Tools, Database & Cloud: ' : 'Tools, Database & Cloud: '}
                </span>
                <span>{categorizedSkills.tools.join(', ')}</span>
              </div>
            )}
          </div>
        </section>

        {/* Section 3: Work Experience */}
        {experiences.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-3">
              {language === 'id' ? 'Pengalaman Kerja & Karir' : 'Work Experience'}
            </h2>
            <div className="space-y-4">
              {experiences.map((exp) => (
                <div key={exp.id} className="break-inside-avoid">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-1">
                    <h3 className="text-xs sm:text-[13px] font-bold text-slate-950">
                      {language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId)}
                      <span className="font-semibold text-slate-700"> · {exp.company}</span>
                    </h3>
                    <span className="text-xs font-semibold text-slate-600 font-mono">
                      {exp.year}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {language === 'id' ? exp.descriptionId : exp.descriptionEn}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 4: Featured Projects */}
        {filteredProjects.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-3">
              {language === 'id' ? 'Proyek Unggulan Terpilih' : 'Key Selected Projects'}
            </h2>
            <div className="space-y-4">
              {filteredProjects.map((p) => (
                <div key={p.id} className="break-inside-avoid">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-1">
                    <h3 className="text-xs sm:text-[13px] font-bold text-slate-950">
                      {language === 'id' ? (p.titleId || p.titleEn) : (p.titleEn || p.titleId)}
                      {p.technologies && p.technologies.length > 0 && (
                        <span className="font-mono font-normal text-xs text-slate-600">
                          {' '}| {p.technologies.slice(0, 5).join(', ')}
                        </span>
                      )}
                    </h3>
                    {p.demoUrl && (
                      <a
                        href={p.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-blue-700 hover:underline font-mono"
                      >
                        {p.demoUrl.replace(/^https?:\/\//, '')}
                      </a>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {language === 'id' 
                      ? (p.shortDescriptionId || p.shortDescriptionEn)
                      : (p.shortDescriptionEn || p.shortDescriptionId)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 5: Education & Certifications */}
        <section className="break-inside-avoid">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-3">
            {language === 'id' ? 'Pendidikan & Kredensial Resmi' : 'Education & Credentials'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* Education entry */}
            <div>
              <p className="font-bold text-slate-950">SMK Wikrama Bogor</p>
              <p className="text-slate-700">
                {language === 'id' ? 'Pengembangan Perangkat Lunak & Gim (PPLG)' : 'Software & Game Development'}
              </p>
              <p className="text-[11px] text-slate-500 font-mono">2023 – Sekarang</p>
            </div>

            {/* Top Certificates */}
            {certificates.slice(0, 4).map((c) => (
              <div key={c.id}>
                <p className="font-bold text-slate-950 truncate" title={c.titleId}>
                  {language === 'id' ? c.titleId : (c.titleEn || c.titleId)}
                </p>
                <p className="text-slate-700 truncate">{c.issuer}</p>
                <p className="text-[11px] text-slate-500 font-mono">{c.year}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Global Print Stylesheet */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm 14mm;
          }
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          nav, footer, .print\\:hidden, #custom-cursor, .fixed {
            display: none !important;
          }
          #resume-document {
            box-shadow: none !important;
            border: none !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .break-inside-avoid {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
}
