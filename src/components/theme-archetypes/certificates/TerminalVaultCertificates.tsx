"use client";

import React from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Certificate } from '@/lib/types';
import { ShieldCheck, Award, Eye, Calendar } from 'lucide-react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';

export const TerminalVaultCertificates: React.FC<ThemeCertificatesVariantProps> = ({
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

        return (
          <motion.div
            key={cert.id || idx}
            whileHover={{ y: -4, scale: 1.01 }}
            onClick={() => onSelectCertificate(cert)}
            className="cursor-pointer rounded-2xl border border-slate-800 bg-slate-950/90 shadow-2xl hover:border-primary/60 hover:shadow-[0_0_25px_rgba(59,130,246,0.18)] transition-all flex flex-col justify-between overflow-hidden group"
          >
            {/* Header Status Bar */}
            <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between text-xs text-slate-300">
              <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{language === 'id' ? 'Terverifikasi Resmi' : 'Officially Verified'}</span>
              </span>
              <span className="text-slate-400 font-medium text-[11px] flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>{cert.year}</span>
              </span>
            </div>

            {/* Certificate Preview Image */}
            <div className="relative aspect-video w-full bg-slate-900/60 overflow-hidden border-b border-slate-800">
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
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-gradient-to-br from-slate-950 to-slate-900">
                  <Award className="w-12 h-12 mb-2 text-primary/60" />
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-medium">
                    {language === 'id' ? 'Dokumen Kredensial' : 'Credential Document'}
                  </span>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="text-[11px] text-sky-400 font-semibold uppercase tracking-wider mb-1">
                  {cert.issuer}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-primary transition-colors line-clamp-2">
                  {title}
                </h3>
                {shortDesc && (
                  <p className="text-xs sm:text-sm text-slate-400 mt-2 line-clamp-2 font-sans font-normal leading-relaxed">
                    {shortDesc}
                  </p>
                )}
              </div>

              {/* Footer CTA */}
              <div className="pt-3.5 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-primary font-semibold group-hover:translate-x-1 transition-transform">
                  <Eye className="w-4 h-4" />
                  <span>{language === 'id' ? 'Lihat Sertifikat' : 'View Certificate'}</span>
                </span>
                <span className="text-[11px] text-slate-500">
                  {language === 'id' 
                    ? `Berlaku: ${cert.validUntil || 'Seumur Hidup'}` 
                    : `Valid: ${cert.validUntil || 'Lifetime'}`}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
