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
import { getEducationEntries, educationProgram, educationPeriod } from '@/lib/education';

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
  const educationEntries = useMemo(() => getEducationEntries(experiences), [experiences]);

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

  const tool =
    'ink-box ink-press inline-flex min-h-[44px] items-center gap-2 bg-sheet px-3 font-display text-sm font-extrabold text-ink';

  return (
    <div className="canvas-dots min-h-screen bg-brand px-3 py-8 text-white sm:px-6 sm:py-12 print:bg-white print:p-0">
      {/* Screen controls, hidden when printing. */}
      <div className="mx-auto mb-8 max-w-[850px] space-y-6 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            onClick={() => play('click')}
            className="group inline-flex min-h-[44px] items-center gap-2 font-code text-sm text-brand-soft hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
            {language === 'id' ? 'Kembali ke beranda' : 'Back to home'}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLanguage(language === 'id' ? 'en' : 'id');
                play('toggle');
              }}
              aria-label={language === 'id' ? 'Ganti ke bahasa Inggris' : 'Switch to Indonesian'}
              className={tool}
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              {language === 'id' ? 'EN' : 'ID'}
            </button>
            {profile.cvUrl && (
              <button type="button" onClick={handleDownloadOriginalPdf} className={tool}>
                <Download className="h-4 w-4" aria-hidden="true" />
                {language === 'id' ? 'PDF asli' : 'Original PDF'}
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="ink-box ink-press inline-flex min-h-[44px] items-center gap-2 bg-pop px-4 font-display text-sm font-extrabold text-ink"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              {language === 'id' ? 'Cetak atau simpan PDF' : 'Print or save as PDF'}
            </button>
          </div>
        </div>

        <div>
          <p className="font-code text-sm text-brand-soft"># CV</p>
          <h1 className="mt-2 font-display text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-tight tracking-[-0.03em]">
            {language === 'id' ? 'CV, siap dicetak' : 'CV, ready to print'}
          </h1>
          <p className="mt-2 max-w-xl text-brand-soft">
            {language === 'id'
              ? 'Saat dicetak, halaman ini menjadi kertas A4 hitam putih yang mudah dibaca sistem ATS perekrut.'
              : 'Printed, this page becomes a plain black and white A4 sheet that recruiters’ ATS software reads easily.'}
          </p>
        </div>

        <div role="group" aria-label={language === 'id' ? 'Fokus peran' : 'Role focus'} className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-code text-sm text-brand-soft">{language === 'id' ? 'fokus:' : 'focus:'}</span>
          {(['all', 'frontend', 'fullstack', 'backend'] as RoleFilter[]).map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={activeFilter === filter}
              onClick={() => {
                play('tab');
                setActiveFilter(filter);
              }}
              className={`inline-flex min-h-[44px] items-center rounded-md border-2 border-ink px-3 font-display text-sm font-extrabold text-ink ${
                activeFilter === filter ? 'bg-pop' : 'bg-sheet hover:-translate-y-0.5'
              }`}
            >
              {filter === 'all' ? (language === 'id' ? 'Semua' : 'All') : filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* The A4 sheet itself. */}
      <div
        id="resume-document"
        className="mx-auto max-w-[850px] rounded-lg border-2 border-ink bg-white p-8 text-slate-900 shadow-ink-lg sm:p-14 print:m-0 print:w-full print:max-w-none print:rounded-none print:border-none print:p-0 print:shadow-none"
        style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
      >
        {/* Document Header */}
        <header className="border-b-2 border-slate-800 pb-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 uppercase">
              {profile.name || 'Nara Andra Tyaga'}
            </h2>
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
            {/* Education entries, from the riwayat in /admin */}
            {educationEntries.map((exp) => {
              const program = educationProgram(exp, language);
              return (
                <div key={exp.id}>
                  <p className="font-bold text-slate-950">{exp.company || exp.titleId}</p>
                  {program && <p className="text-slate-700">{program}</p>}
                  <p className="text-[11px] text-slate-500 font-mono">{educationPeriod(exp.year, language)}</p>
                </div>
              );
            })}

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
