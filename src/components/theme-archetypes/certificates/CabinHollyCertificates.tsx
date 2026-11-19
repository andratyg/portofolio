"use client";

import React from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Certificate } from '@/lib/types';
import { Award, Snowflake } from 'lucide-react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';

export const CabinHollyCertificates: React.FC<ThemeCertificatesVariantProps> = ({
  certificates,
  language,
  onSelectCertificate,
}) => {
  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 font-serif">
      {certificates.map((cert, idx) => {
        const title = (language === 'id' ? cert.titleId : (cert.titleEn || cert.titleId)) || cert.titleId || 'Sertifikat';
        const shortDesc = (language === 'id' ? cert.shortDescriptionId : (cert.shortDescriptionEn || cert.shortDescriptionId)) || '';
        const hasImage = typeof cert.imageUrl === 'string' && cert.imageUrl.trim().startsWith('http');

        return (
          <motion.div
            key={cert.id || idx}
            whileHover={{ y: -4, scale: 1.02 }}
            onClick={() => onSelectCertificate(cert)}
            className="cursor-pointer rounded-2xl bg-gradient-to-b from-[#0e2518]/95 to-[#06170d]/95 border-2 border-emerald-500/30 hover:border-red-400 shadow-2xl hover:shadow-[0_0_30px_rgba(239,68,68,0.25)] transition-all flex flex-col justify-between overflow-hidden group relative"
          >
            {/* Top Holiday Ribbon Bar */}
            <div className="bg-emerald-950/95 border-b border-emerald-500/25 px-4 py-2.5 flex items-center justify-between text-emerald-200 text-xs">
              <span className="flex items-center gap-1.5 font-bold">
                <Snowflake className="w-3.5 h-3.5 text-cyan-300 animate-spin-slow" />
                <span>
                  {language === 'id' ? `PIAGAM KEHORMATAN // ${cert.year}` : `HOLIDAY HONOR ROLL // ${cert.year}`}
                </span>
              </span>
              <span className="text-rose-300 font-bold text-[10px] bg-rose-950/80 px-2.5 py-0.5 rounded-full border border-rose-500/30 flex items-center gap-1">
                <Award className="w-3 h-3 text-amber-400" />
                <span>{language === 'id' ? 'TERVERIFIKASI' : 'VERIFIED'}</span>
              </span>
            </div>

            {/* Certificate Preview Image */}
            <div className="relative aspect-video w-full bg-emerald-950 overflow-hidden border-b border-emerald-500/20">
              {hasImage ? (
                <Image
                  src={cert.imageUrl}
                  alt={title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-95"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-emerald-400/40">
                  <Award className="w-12 h-12 mb-1" />
                  <span className="text-[10px] uppercase tracking-widest font-mono">
                    {language === 'id' ? 'DIPLOMA PONDOK' : 'FROSTED DIPLOMA'}
                  </span>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-1 font-mono">
                  {cert.issuer}
                </div>
                <h3 className="text-base font-bold text-slate-100 group-hover:text-rose-300 transition-colors line-clamp-2">
                  {title}
                </h3>
                {shortDesc && (
                  <p className="text-xs text-slate-300/80 mt-2 line-clamp-2 leading-relaxed">
                    {shortDesc}
                  </p>
                )}
              </div>

              {/* Holiday Seal Footer */}
              <div className="pt-3 border-t border-emerald-500/20 flex items-center justify-between text-xs text-emerald-300">
                <span className="font-semibold flex items-center gap-1.5 group-hover:text-rose-300 transition-colors">
                  <Snowflake className="w-3.5 h-3.5 text-cyan-300 group-hover:rotate-45 transition-transform" />
                  <span>{language === 'id' ? 'Buka Kredensial' : 'Inspect Credential'}</span>
                </span>
                <span className="text-[10px] text-emerald-400/70 font-mono">
                  {cert.validUntil
                    ? (language === 'id' ? `Berlaku: ${cert.validUntil}` : `Exp: ${cert.validUntil}`)
                    : (language === 'id' ? 'Seumur Hidup' : 'Lifetime')}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
