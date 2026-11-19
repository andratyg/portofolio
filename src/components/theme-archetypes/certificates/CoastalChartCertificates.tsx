"use client";

import React from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Certificate } from '@/lib/types';
import { Award, Compass, Waves } from 'lucide-react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';

export const CoastalChartCertificates: React.FC<ThemeCertificatesVariantProps> = ({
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
            whileHover={{ y: -4, scale: 1.02 }}
            onClick={() => onSelectCertificate(cert)}
            className="cursor-pointer rounded-[2.25rem] bg-white/95 dark:bg-slate-900/90 border-2 border-orange-300/60 dark:border-orange-500/30 shadow-lg shadow-orange-500/10 hover:border-orange-500 hover:shadow-orange-500/25 transition-all flex flex-col justify-between overflow-hidden group"
          >
            {/* Top Swell Header */}
            <div className="px-5 py-3 flex items-center justify-between text-xs font-semibold text-orange-600 dark:text-orange-400 border-b border-orange-200/50 dark:border-orange-950 bg-orange-50/50 dark:bg-orange-950/20">
              <span className="flex items-center gap-1.5 font-mono">
                <Compass className="w-3.5 h-3.5 text-orange-500" />
                <span>{language === 'id' ? `PASPOR PESISIR // ${cert.year}` : `COASTAL PASS // ${cert.year}`}</span>
              </span>
              <span className="text-[11px] bg-orange-500/10 text-orange-600 dark:text-orange-400 px-2 py-0.5 rounded-full font-bold">
                {language === 'id' ? 'TERVERIFIKASI' : 'CERTIFIED'}
              </span>
            </div>

            {/* Certificate Preview Image */}
            <div className="relative aspect-video w-full bg-orange-100/30 dark:bg-slate-800 overflow-hidden">
              {hasImage ? (
                <Image
                  src={cert.imageUrl}
                  alt={title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-orange-500/40">
                  <Waves className="w-12 h-12 mb-1" />
                  <span className="text-[10px] font-mono uppercase">{language === 'id' ? 'Kredensial Maritim' : 'Maritime Certificate'}</span>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="text-[11px] font-bold text-orange-600 uppercase tracking-wide mb-1 font-mono">
                  {cert.issuer}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors line-clamp-2">
                  {title}
                </h3>
                {shortDesc && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {shortDesc}
                  </p>
                )}
              </div>

              {/* Coastal Badge Footer */}
              <div className="pt-3 border-t border-orange-100 dark:border-orange-950 flex items-center justify-between text-xs text-orange-600">
                <span className="font-semibold flex items-center gap-1">
                  <span>{language === 'id' ? 'Telusuri Log Navigasi' : 'Explore Navigation Log'}</span>
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {cert.validUntil ? `Exp: ${cert.validUntil}` : (language === 'id' ? 'Permanen' : 'Permanent')}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
