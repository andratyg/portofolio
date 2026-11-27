"use client";

import React from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { ShieldCheck, Award, Eye, Calendar } from 'lucide-react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { springs } from '@/components/motion/motion-config';

export const TerminalVaultCertificates: React.FC<ThemeCertificatesVariantProps> = ({
  certificates,
  language,
  onSelectCertificate,
}) => {
  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 font-sans pt-3">
      {certificates.map((cert, idx) => {
        const title = (language === 'id' ? cert.titleId : (cert.titleEn || cert.titleId)) || cert.titleId || 'Sertifikat';
        const shortDesc = (language === 'id' ? cert.shortDescriptionId : (cert.shortDescriptionEn || cert.shortDescriptionId)) || '';
        const hasImage = typeof cert.imageUrl === 'string' && cert.imageUrl.trim().startsWith('http');
        const indexBadge = `${String(idx + 1).padStart(2, '0')} / ${String(certificates.length).padStart(2, '0')}`;

        return (
          <motion.div
            key={cert.id || idx}
            whileHover={{ y: -5 }}
            transition={springs.snappy}
            className="relative pt-3 h-full"
          >
            {/* Top Index Badge matching Dark Card Deck aesthetic */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 px-3 py-0.5 rounded-sm bg-[#2b204d] border border-[#7c66bd]/75 shadow-md text-[10px] font-bold tracking-[0.18em] text-white tabular-nums">
              {indexBadge}
            </div>

            <SpotlightCard
              spotlightColor="rgba(245, 158, 11, 0.14)"
              spotlightSize={320}
              onClick={() => onSelectCertificate(cert)}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectCertificate(cert);
                }
              }}
              tabIndex={0}
              role="button"
              className="cursor-pointer rounded-2xl border border-[#6b57a8]/65 bg-[#17112b]/95 hover:border-[#c23c6f]/80 focus-visible:outline-2 focus-visible:outline-amber-400 shadow-[0_16px_40px_rgba(6,4,14,0.8)] transition-all flex flex-col justify-between overflow-hidden group h-full relative"
            >
              {/* Header Status Bar */}
              <div className="px-4 pt-5 pb-2.5 border-b border-[#342956]/70 flex items-center justify-between text-xs text-[#c4bddb]">
                <span className="flex items-center gap-1.5 font-semibold text-amber-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'id' ? 'Terverifikasi' : 'Verified'}</span>
                </span>
                <span className="text-[#b5acd1] font-medium text-[11px] flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{cert.year}</span>
                </span>
              </div>

              {/* Certificate Preview Image */}
              <div className="relative aspect-video w-full bg-[#110c1e] overflow-hidden border-b border-[#342956]/70">
                {hasImage ? (
                  <Image
                    src={cert.imageUrl}
                    alt={title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-95 contrast-105"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#b5acd1] bg-gradient-to-br from-[#17112b] to-[#0e0a1a]">
                    <Award className="w-12 h-12 mb-2 text-amber-400/75" />
                    <span className="text-xs uppercase tracking-wider font-medium">
                      {language === 'id' ? 'Dokumen Kredensial' : 'Credential Document'}
                    </span>
                  </div>
                )}
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-[11px] text-amber-300 font-semibold uppercase tracking-wider mb-1">
                    {cert.issuer}
                  </div>
                  <h3 className="font-headline text-sm sm:text-base font-bold uppercase tracking-wide text-white group-hover:text-amber-300 transition-colors line-clamp-2">
                    {title}
                  </h3>
                  {shortDesc && (
                    <p className="text-xs sm:text-sm text-[#c4bddb] mt-2 line-clamp-2 font-sans font-normal leading-relaxed">
                      {shortDesc}
                    </p>
                  )}
                </div>

                {/* Footer CTA */}
                <div className="pt-3.5 border-t border-[#342956]/70 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-white group-hover:text-amber-300 font-semibold group-hover:translate-x-1 transition-all min-h-[36px]">
                    <Eye className="w-4 h-4 text-amber-400" />
                    <span>{language === 'id' ? 'Lihat Sertifikat' : 'View Certificate'}</span>
                  </span>
                  <span className="text-[11px] text-[#b5acd1]">
                    {language === 'id'
                      ? `Berlaku: ${cert.validUntil || 'Seumur Hidup'}`
                      : `Valid: ${cert.validUntil || 'Lifetime'}`}
                  </span>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        );
      })}
    </div>
  );
};
