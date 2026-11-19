"use client";

import React from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Certificate } from '@/lib/types';
import { Award, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';

export const SwissArchiveCertificates: React.FC<ThemeCertificatesVariantProps> = ({
  certificates,
  language,
  onSelectCertificate,
}) => {
  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
      {certificates.map((cert, idx) => {
        const title = (language === 'id' ? cert.titleId : (cert.titleEn || cert.titleId)) || cert.titleId || 'Sertifikat';
        const shortDesc = (language === 'id' ? cert.shortDescriptionId : (cert.shortDescriptionEn || cert.shortDescriptionId)) || '';
        const hasImage = typeof cert.imageUrl === 'string' && cert.imageUrl.trim().startsWith('http');
        const num = (idx + 1).toString().padStart(2, '0');

        return (
          <motion.div
            key={cert.id || idx}
            whileHover={{ y: -3 }}
            onClick={() => onSelectCertificate(cert)}
            className="cursor-pointer border border-foreground/20 bg-card hover:border-foreground transition-all duration-300 flex flex-col justify-between overflow-hidden group shadow-xs hover:shadow-md"
          >
            {/* Top Swiss Archival Index Bar */}
            <div className="px-4 py-2 border-b border-foreground/15 flex items-center justify-between font-mono text-[11px] text-muted-foreground uppercase bg-muted/30">
              <span className="font-bold text-foreground">N° {num} · {language === 'id' ? 'ARSIP' : 'RECORD'}</span>
              <span>{language === 'id' ? `TERAKREDITASI / ${cert.year}` : `ACCREDITED / ${cert.year}`}</span>
            </div>

            {/* Certificate Preview Image */}
            <div className="relative aspect-video w-full bg-muted/40 overflow-hidden border-b border-foreground/10">
              {hasImage ? (
                <Image
                  src={cert.imageUrl}
                  alt={title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-102 transition-transform duration-500 filter grayscale contrast-125 group-hover:grayscale-0"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/60 bg-muted/20">
                  <Award className="w-10 h-10 mb-1 opacity-40" />
                  <span className="text-[10px] font-mono uppercase tracking-widest">
                    {language === 'id' ? 'ARSIP RESMI' : 'OFFICIAL ARCHIVE'}
                  </span>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1.5">
                  {cert.issuer}
                </div>
                <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 uppercase tracking-tight">
                  {title}
                </h3>
                {shortDesc && (
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                    {shortDesc}
                  </p>
                )}
              </div>

              {/* Footer Stamp */}
              <div className="pt-3 border-t border-foreground/15 flex items-center justify-between text-xs font-mono">
                <span className="font-bold flex items-center gap-1 group-hover:underline">
                  <span>{language === 'id' ? 'TINJAU ARSIP' : 'EXAMINE DOSSIER'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {language === 'id' ? 'STATUS: TERVERIFIKASI' : 'STATUS: VERIFIED'}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
