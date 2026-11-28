"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { useTheme } from '../providers/ThemeContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../ui/dialog';
import { Award, Eye, Landmark, Info, ExternalLink, Search, ChevronDown, Check, ShieldCheck, Scroll, Snowflake, Moon, Trophy, ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { Certificate } from '@/lib/types';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuSeparator } from '../ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useEditableContent } from '@/stores/ContentStore';
import { cn } from '@/lib/utils';
import { useThemeLayout } from '@/hooks/use-theme-layout';
import { LayoutFamily, ThemeCertificatesVariantProps } from '@/types/theme-layout';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

// Archetypes
import { TerminalVaultCertificates } from '../theme-archetypes/certificates/TerminalVaultCertificates';
import { SwissArchiveCertificates } from '../theme-archetypes/certificates/SwissArchiveCertificates';
import { SpatialPassbookCertificates } from '../theme-archetypes/certificates/SpatialPassbookCertificates';
import { JournalGalleryCertificates } from '../theme-archetypes/certificates/JournalGalleryCertificates';
import { CoastalChartCertificates } from '../theme-archetypes/certificates/CoastalChartCertificates';
import { PalaceDecreeCertificates } from '../theme-archetypes/certificates/PalaceDecreeCertificates';
import { ScrollMandateCertificates } from '../theme-archetypes/certificates/ScrollMandateCertificates';
import { CabinHollyCertificates } from '../theme-archetypes/certificates/CabinHollyCertificates';
import { DossierArchiveCertificates } from '../theme-archetypes/certificates/DossierArchiveCertificates';
import { BogorScrollCertificates } from '../theme-archetypes/certificates/BogorScrollCertificates';

const CERTIFICATES_REGISTRY: Record<string, React.FC<ThemeCertificatesVariantProps>> = {
  dark: TerminalVaultCertificates,
  light: SwissArchiveCertificates,
  editorial: SwissArchiveCertificates,
  liquid: SpatialPassbookCertificates,
  catppuccin: JournalGalleryCertificates,
  sunset: CoastalChartCertificates,
  ramadan: PalaceDecreeCertificates,
  imlek: ScrollMandateCertificates,
  natal: CabinHollyCertificates,
  dossier: DossierArchiveCertificates,
  bogor: BogorScrollCertificates,
};

const LAYOUT_FAMILY_FALLBACKS: Record<LayoutFamily, React.FC<ThemeCertificatesVariantProps>> = {
  terminal: TerminalVaultCertificates,
  editorial: SwissArchiveCertificates,
  spatial: SpatialPassbookCertificates,
  journal: JournalGalleryCertificates,
  coastal: CoastalChartCertificates,
  palace: PalaceDecreeCertificates,
  scroll: ScrollMandateCertificates,
  cabin: CabinHollyCertificates,
  dossier: DossierArchiveCertificates,
  bogor: BogorScrollCertificates,
};

interface CertificatesProps {
  initialCertificates?: Certificate[];
}

export const Certificates = ({ initialCertificates }: CertificatesProps) => {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const { layoutFamily } = useThemeLayout();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const currentTheme = mounted ? theme : 'light';

  const { certificates: storeCertificates, profile, isLoading: storeLoading } = useProjectStore();
  const { certificatesTitle: storeCertTitle, certificatesSubtitle: storeCertSubtitle } = useEditableContent(language);

  const certificatesTitle = language === 'id'
    ? (profile?.certificatesTitleId || storeCertTitle || t.navCertificates)
    : (profile?.certificatesTitleEn || storeCertTitle || t.navCertificates);

  const certificatesSubtitle = language === 'id'
    ? (profile?.certificatesSubtitleId || storeCertSubtitle)
    : (profile?.certificatesSubtitleEn || storeCertSubtitle);

  const certificates = useMemo(
    () => (storeCertificates.length > 0 ? storeCertificates : (initialCertificates ?? [])),
    [storeCertificates, initialCertificates]
  );
  const isLoading = storeLoading && certificates.length === 0;

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIssuers, setSelectedIssuers] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('newest');
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Carousel Pagination & Next/Prev Controls State
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [totalSlides, setTotalSlides] = useState(0);

  useEffect(() => {
    if (!carouselApi) return;
    setTotalSlides(carouselApi.scrollSnapList().length);
    setCurrentSlide(carouselApi.selectedScrollSnap() + 1);

    const onSelect = () => {
      setCurrentSlide(carouselApi.selectedScrollSnap() + 1);
    };

    carouselApi.on("select", onSelect);
    carouselApi.on("reInit", () => {
      setTotalSlides(carouselApi.scrollSnapList().length);
      setCurrentSlide(carouselApi.selectedScrollSnap() + 1);
    });

    return () => {
      carouselApi.off("select", onSelect);
    };
  }, [carouselApi]);

  const issuers = useMemo(() => 
    Array.from(new Set(certificates.map(c => c.issuer?.trim()).filter(Boolean))) as string[], 
    [certificates]
  );

  const filteredCertificates = useMemo(() => {
    let filtered = certificates;

    if (searchTerm) {
      filtered = filtered.filter(cert => 
        (cert.titleId?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (cert.titleEn?.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedIssuers.length > 0) {
      filtered = filtered.filter(cert => selectedIssuers.includes(cert.issuer?.trim()));
    }

    return filtered.sort((a, b) => {
      const titleA = (language === 'id' ? (a.titleId || a.titleEn || '') : (a.titleEn || a.titleId || '')).toLowerCase();
      const titleB = (language === 'id' ? (b.titleId || b.titleEn || '') : (b.titleEn || b.titleId || '')).toLowerCase();
      switch (sortBy) {
        case 'oldest':
          return parseInt(a.year) - parseInt(b.year);
        case 'asc':
          return titleA.localeCompare(titleB);
        case 'desc':
          return titleB.localeCompare(titleA);
        case 'newest':
        default:
          return parseInt(b.year) - parseInt(a.year);
      }
    });
  }, [certificates, searchTerm, selectedIssuers, sortBy, language]);

  const certificatePages = useMemo(() => {
    const pageSize = 6;
    const pages = [];
    for (let i = 0; i < filteredCertificates.length; i += pageSize) {
        pages.push(filteredCertificates.slice(i, i + pageSize));
    }
    return pages;
  }, [filteredCertificates]);

  const handleIssuerToggle = (issuer: string) => {
    setSelectedIssuers(prev => 
      prev.includes(issuer) ? prev.filter(i => i !== issuer) : [...prev, issuer]
    );
  };

  const certSchema = useMemo(() => {
    if (!certificates || certificates.length === 0) return null;
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "itemListElement": certificates.map((c, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "EducationalOccupationalCredential",
          "name": c.titleId || c.titleEn,
          "description": c.shortDescriptionId || c.shortDescriptionEn,
          "credentialCategory": "Certificate",
          "recognizedBy": {
            "@type": "Organization",
            "name": c.issuer
          },
          "dateCreated": c.year,
          "url": typeof c.credentialUrl === 'string' && c.credentialUrl.startsWith('http') ? c.credentialUrl : undefined,
          "image": c.imageUrl
        }
      }))
    };
  }, [certificates]);

  const handleSelectCert = (cert: Certificate) => {
    setSelectedCertificate(cert);
    setIsDialogOpen(true);
  };

  const VariantComponent = 
    CERTIFICATES_REGISTRY[currentTheme] ||
    LAYOUT_FAMILY_FALLBACKS[layoutFamily] ||
    TerminalVaultCertificates;

  if (isLoading) return (
    <section id="certificates" className="py-20 md:py-28 bg-muted/20 relative scroll-mt-16 sm:scroll-mt-20 md:scroll-mt-24">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-8 md:mb-12 space-y-4">
          <div className="h-6 w-32 bg-card/80 animate-pulse rounded-full mx-auto" />
          <div className="h-10 w-64 bg-card/80 animate-pulse rounded-xl mx-auto" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 bg-card/80 animate-pulse rounded-2xl" />
          ))}
        </div>
      </div>
    </section>
  );

  const selectedTitle = selectedCertificate 
    ? ((language === 'id' ? selectedCertificate.titleId : (selectedCertificate.titleEn || selectedCertificate.titleId)) || selectedCertificate.titleId || 'Sertifikat')
    : '';

  const hasSelectedImage = typeof selectedCertificate?.imageUrl === 'string' && selectedCertificate.imageUrl.trim().startsWith('http');
  const hasSelectedCredentialUrl = typeof selectedCertificate?.credentialUrl === 'string' && selectedCertificate.credentialUrl.trim().length > 5 && selectedCertificate.credentialUrl.trim().startsWith('http');

  return (
    <section id="certificates" className={cn(
      "py-20 md:py-28 relative transition-colors duration-500 scroll-mt-16 sm:scroll-mt-20 md:scroll-mt-24",
      currentTheme === 'dark'
        ? "bg-[#0e0a1a] text-[#f7f5fc]"
        : currentTheme === 'light'
          ? "bg-[#f4f9fe] text-[#0f1f38]"
          : currentTheme === 'bogor'
            ? "bg-[#060907] text-[#f2f6f3]"
            : "bg-muted/20"
    )}>
      {certSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(certSchema) }}
        />
      )}

      {/* Decorative patterns per theme */}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_0%,rgba(109,87,168,0.10),transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'light' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(56,189,248,0.08),transparent_70%)] pointer-events-none" />
      )}

      <div className="container mx-auto px-4 sm:px-6 relative z-10">

        {/* Header */}
        <div className="mb-12 md:mb-16 text-center max-w-3xl mx-auto space-y-4">
          {currentTheme === 'dark' ? (
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b5acd1] block">
              {language === 'id' ? 'Kredensial & Sertifikasi Resmi' : 'Official Credentials & Certifications'}
            </span>
          ) : currentTheme === 'light' ? (
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#93c5fd] text-[#0f5ba8] text-xs font-bold uppercase tracking-widest shadow-2xs">
              <Award className="w-3.5 h-3.5 text-[#d13252]" />
              <span>{language === 'id' ? 'Kredensial & Sertifikasi Resmi' : 'Official Credentials & Certifications'}</span>
            </span>
          ) : currentTheme === 'catppuccin' ? (
            <div className="craft-stitched-border inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#fffcf7] text-xs font-mono text-amber-900">
              <span>{language === 'id' ? 'Arsip Kredensial & Sertifikasi' : 'Credentials & Certification Archive'}</span>
            </div>
          ) : currentTheme === 'sunset' ? (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-500/10 border border-orange-400/30 text-xs font-bold text-orange-600">
              <Award className="w-3.5 h-3.5 text-orange-500" />
              <span>{language === 'id' ? 'Kredensial Terverifikasi' : 'Verified Credentials'}</span>
            </div>
          ) : currentTheme === 'ramadan' ? (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-xs font-serif text-yellow-300">
              <ShieldCheck className="w-3.5 h-3.5 text-yellow-400" />
              <span>{language === 'id' ? 'Piagam & Kredensial' : 'Official Decrees & Credentials'}</span>
            </div>
          ) : currentTheme === 'imlek' ? (
            <div className="oriental-seal-stamp inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md bg-red-950 text-xs font-bold text-yellow-300">
              <Award className="w-3.5 h-3.5 text-yellow-400" />
              <span>荣誉证书 · {language === 'id' ? 'Sertifikat Resmi' : 'Certifications'}</span>
            </div>
          ) : currentTheme === 'natal' ? (
            <div className="frost-window-card inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cyan-950/70 border border-cyan-400/30 text-xs font-semibold text-cyan-200">
              <Snowflake className="w-3.5 h-3.5 text-cyan-300 animate-spin-slow" />
              <span>{language === 'id' ? 'Sertifikasi Terverifikasi' : 'Verified Certifications'}</span>
            </div>
          ) : currentTheme === 'bogor' ? (
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#6ee7b7] block">
              {language === 'id' ? '04 / Kredensial Resmi' : '04 / Official Credentials'}
            </span>
          ) : (
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase">
              <span>{language === 'id' ? 'KREDENSIAL RESMI' : 'OFFICIAL CREDENTIALS'}</span>
            </div>
          )}

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-foreground">
            {certificatesSubtitle}
          </h2>
        </div>

        {/* Filter & Search Bar */}
        <div className={cn(
          "max-w-4xl mx-auto p-3.5 sm:p-5 rounded-2xl shadow-sm mb-10 md:mb-14 flex flex-col sm:flex-row gap-3 sm:gap-4 transition-all",
          currentTheme === 'dark' ? "bg-[#17112b]/95 border border-[#5b4891]/50 text-xs shadow-lg" :
          currentTheme === 'catppuccin' ? "bg-[#fffcf7] craft-stitched-border" :
          currentTheme === 'sunset' ? "bg-white/80 border border-orange-200" :
          currentTheme === 'ramadan' ? "bg-emerald-950/50 border border-yellow-500/30" :
          currentTheme === 'imlek' ? "bg-red-950/50 border border-yellow-500/30" :
          currentTheme === 'natal' ? "frost-window-card bg-sky-950/60" :
          currentTheme === 'light' ? "bg-white/95 border border-[#bfdbfe] shadow-[0_12px_32px_-12px_rgba(15,91,168,0.12)]" :
          currentTheme === 'bogor' ? "rounded-sm bg-[#0d130f] border border-white/12 shadow-lg" :
          "bg-card/70 border border-border/40 backdrop-blur-sm"
        )}>
          <div className="relative flex-1">
            <Search className={cn(
              "absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4",
              currentTheme === 'dark' ? "text-[#b5acd1]" : currentTheme === 'light' ? "text-[#0f5ba8]" : currentTheme === 'bogor' ? "text-[#9eb2a4]" : "text-muted-foreground"
            )} />
            <Input 
              placeholder={t.searchCertificates}
              className={cn(
                "h-11 sm:h-12 rounded-xl pl-11 text-xs sm:text-sm",
                currentTheme === 'dark'
                  ? "bg-[#110c1e] border-[#5b4891]/50 text-[#f7f5fc] placeholder:text-[#b5acd1]/60 focus:border-amber-400"
                  : currentTheme === 'light'
                  ? "bg-[#f8fbff] border-[#bfdbfe] text-[#0f1f38] placeholder:text-[#354d6e]/70 focus:border-[#0f5ba8]"
                  : currentTheme === 'bogor'
                  ? "rounded-sm bg-[#060907] border-white/15 text-[#f2f6f3] placeholder:text-[#9eb2a4]/70 focus:border-[#34d399]"
                  : "bg-background/60 border-border/40"
              )}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-2.5 sm:gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "h-11 sm:h-12 rounded-xl px-4 flex-1 sm:flex-none justify-between gap-2 text-xs font-bold",
                    currentTheme === 'dark'
                      ? "bg-[#110c1e] border-[#5b4891]/50 text-[#f7f5fc] hover:bg-[#21183d]"
                      : currentTheme === 'light'
                      ? "bg-[#f8fbff] border-[#bfdbfe] text-[#0f1f38] hover:bg-[#e6f1fc]"
                      : currentTheme === 'bogor'
                      ? "rounded-sm bg-[#060907] border-white/15 text-[#f2f6f3] hover:bg-[#151e18]"
                      : "bg-background/60 border-border/40"
                  )}
                >
                  <span className="truncate">{t.filterByIssuer}{selectedIssuers.length > 0 ? ` (${selectedIssuers.length})` : ''}</span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 max-h-64 overflow-y-auto">
                <DropdownMenuLabel className="text-xs uppercase font-bold text-muted-foreground">Lembaga Penerbit</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {issuers.map(issuer => (
                  <DropdownMenuCheckboxItem
                    key={issuer}
                    checked={selectedIssuers.includes(issuer)}
                    onSelect={(e) => e.preventDefault()}
                    onClick={() => handleIssuerToggle(issuer)}
                    className="text-xs font-semibold"
                  >
                    {issuer}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger
                aria-label={`${t.sortBy} sertifikat`}
                className={cn(
                  "h-11 sm:h-12 rounded-xl px-4 sm:w-44 text-xs font-bold",
                  currentTheme === 'dark'
                    ? "bg-[#110c1e] border-[#5b4891]/50 text-[#f7f5fc] hover:bg-[#21183d]"
                    : currentTheme === 'light'
                    ? "bg-[#f8fbff] border-[#bfdbfe] text-[#0f1f38] hover:bg-[#e6f1fc]"
                    : currentTheme === 'bogor'
                    ? "rounded-sm bg-[#060907] border-white/15 text-[#f2f6f3] hover:bg-[#151e18]"
                    : "bg-background/60 border-border/40"
                )}
              >
                <SelectValue placeholder={t.sortBy} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest" className="text-xs font-semibold">{t.sortOptions.newest}</SelectItem>
                <SelectItem value="oldest" className="text-xs font-semibold">{t.sortOptions.oldest}</SelectItem>
                <SelectItem value="asc" className="text-xs font-semibold">{t.sortOptions.asc}</SelectItem>
                <SelectItem value="desc" className="text-xs font-semibold">{t.sortOptions.desc}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Carousel Content with Reserved Minimum Height (CLS = 0.000) */}
        <div className="min-h-[580px] w-full">
          {filteredCertificates.length > 0 ? (
            <div className="relative max-w-6xl mx-auto px-0 sm:px-10">
              <Carousel
                setApi={setCarouselApi}
                plugins={[Autoplay({ delay: 6000, stopOnInteraction: true })]}
                opts={{ loop: true }}
                className="w-full"
              >
                <CarouselContent>
                  {certificatePages.map((page, index) => (
                    <CarouselItem key={index}>
                      <VariantComponent
                        layoutFamily={layoutFamily}
                        currentTheme={currentTheme}
                        certificates={page}
                        language={language}
                        selectedCertificate={selectedCertificate}
                        onSelectCertificate={handleSelectCert}
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="hidden sm:flex -left-4 md:-left-6 h-11 w-11 bg-card/90 backdrop-blur-sm border-border/40 shadow-md hover:bg-primary hover:text-primary-foreground" />
                <CarouselNext className="hidden sm:flex -right-4 md:-right-6 h-11 w-11 bg-card/90 backdrop-blur-sm border-border/40 shadow-md hover:bg-primary hover:text-primary-foreground" />
              </Carousel>

              {/* Responsive Bottom Certificate Pagination Controls (Mobile & Desktop) */}
              {totalSlides > 1 && (
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-3.5 sm:p-4 rounded-2xl bg-card/70 border border-border/50 backdrop-blur-md max-w-2xl mx-auto shadow-sm">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => carouselApi?.scrollPrev()}
                    className="h-10 px-4 rounded-xl font-bold text-xs uppercase gap-1.5 w-full sm:w-auto shadow-2xs"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{language === 'id' ? 'Sebelumnya' : 'Previous'}</span>
                  </Button>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      {language === 'id'
                        ? `Halaman ${currentSlide} dari ${totalSlides}`
                        : `Page ${currentSlide} of ${totalSlides}`}
                    </span>
                    <div className="flex items-center gap-1.5 ml-2">
                      {Array.from({ length: totalSlides }).map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => carouselApi?.scrollTo(i)}
                          aria-label={`Ke halaman ${i + 1}`}
                          className={cn(
                            "h-2 rounded-full transition-all duration-300 cursor-pointer",
                            currentSlide === i + 1
                              ? "w-6 bg-primary"
                              : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                          )}
                        />
                      ))}
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => carouselApi?.scrollNext()}
                    className="h-10 px-4 rounded-xl font-bold text-xs uppercase gap-1.5 w-full sm:w-auto shadow-2xs"
                  >
                    <span>{language === 'id' ? 'Selanjutnya' : 'Next'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20">
              <Info className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-foreground">{t.noCertificatesFound}</h3>
              <p className="text-muted-foreground text-xs mt-1">{t.noCertificatesFoundHint}</p>
            </div>
          )}
        </div>
      </div>

      {/* Shared Interactive Modal Dialog for Inspecting Selected Certificate */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        {selectedCertificate && (
          <DialogContent className="w-[95vw] sm:max-w-[700px] max-h-[95dvh] sm:h-[85vh] p-0 border border-border/30 shadow-2xl flex flex-col bg-card text-card-foreground rounded-[2rem] overflow-hidden">
            <div className="bg-card border-b p-5 sm:p-7 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <Badge className="bg-primary text-primary-foreground text-xs font-bold px-3 uppercase">
                  {selectedCertificate.issuer}
                </Badge>
                <DialogTitle className="text-lg sm:text-2xl font-black tracking-normal">
                  {selectedTitle}
                </DialogTitle>
              </div>
              {hasSelectedCredentialUrl && (
                <Button 
                  onClick={() => window.open(selectedCertificate.credentialUrl, '_blank', 'noopener,noreferrer')}
                  className="rounded-xl h-11 gap-2 font-bold uppercase text-xs tracking-wider shadow-md hover:scale-105 active:scale-95 transition-all bg-primary text-primary-foreground shrink-0"
                >
                  {language === 'id' ? 'Buka Dokumen Asli' : 'Open Credential Document'} 
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-8 space-y-6 sm:space-y-8 no-scrollbar bg-muted/20">
              {hasSelectedImage ? (
                <div className="relative aspect-video rounded-2xl overflow-hidden border shadow-xl bg-muted">
                  <Image 
                    src={selectedCertificate.imageUrl!}
                    alt={selectedTitle} 
                    fill 
                    className="object-contain"
                    sizes="(max-width: 768px) 95vw, 680px"
                    quality={75}
                  />
                </div>
              ) : (
                <div className="aspect-video rounded-2xl bg-muted/30 border-dashed border flex flex-col items-center justify-center text-muted-foreground">
                  <Info className="h-10 w-10 opacity-30" />
                  <p className="text-xs font-bold italic mt-3">
                    {language === 'id' ? 'Visual dokumen tidak tersedia.' : 'Credential document preview unavailable.'}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-card p-4 rounded-xl border shadow-xs text-center">
                  <p className="text-[11px] font-bold text-muted-foreground uppercase mb-1">{language === 'id' ? 'Tahun Terbit' : 'Year Issued'}</p>
                  <p className="text-xs sm:text-sm font-black">{selectedCertificate.year}</p>
                </div>
                <div className="bg-card p-4 rounded-xl border shadow-xs text-center">
                  <p className="text-[11px] font-bold text-muted-foreground uppercase mb-1">{language === 'id' ? 'Masa Berlaku' : 'Validity'}</p>
                  <p className="text-xs sm:text-sm font-black">{selectedCertificate.validUntil || (language === 'id' ? 'Seumur Hidup' : 'Lifetime')}</p>
                </div>
                <div className="bg-card p-4 rounded-xl border shadow-xs text-center col-span-2">
                  <p className="text-[11px] font-bold text-muted-foreground uppercase mb-1">{language === 'id' ? 'Status Verifikasi' : 'Verification Status'}</p>
                  <p className="text-xs sm:text-sm font-black text-primary">{language === 'id' ? 'Validasi Industri Terkonfirmasi' : 'Industry Verified'}</p>
                </div>
              </div>

              <section className="bg-card p-6 sm:p-7 rounded-2xl border shadow-xs space-y-4">
                <h4 className="text-base font-black uppercase tracking-tight flex items-center gap-2.5">
                  <Award className="h-4 w-4 text-primary" /> {language === 'id' ? 'Narasi Validasi Kredensial' : 'Credential Validation Narrative'}
                </h4>
                <DialogDescription className="text-muted-foreground leading-relaxed text-sm font-medium whitespace-pre-wrap">
                  {(language === 'id' ? selectedCertificate.fullDescriptionId : selectedCertificate.fullDescriptionEn) || 
                   (language === 'id' ? selectedCertificate.shortDescriptionId : selectedCertificate.shortDescriptionEn) || 
                   (language === 'id' ? 'Tidak ada deskripsi detail tambahan untuk sertifikat ini.' : 'No additional detailed description available.')}
                </DialogDescription>
              </section>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
};
