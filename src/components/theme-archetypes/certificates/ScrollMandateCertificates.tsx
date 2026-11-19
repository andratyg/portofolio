"use client";

import React from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Certificate } from '@/lib/types';
import { Award, Scroll } from 'lucide-react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';

export const ScrollMandateCertificates: React.FC<ThemeCertificatesVariantProps> = ({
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
            className="cursor-pointer rounded-2xl bg-gradient-to-b from-[#2d0909]/95 to-[#190404]/95 border-2 border-yellow-500/40 shadow-2xl hover:border-yellow-400 hover:shadow-[0_0_30px_rgba(220,38,38,0.35)] transition-all flex flex-col justify-between overflow-hidden group relative"
          >
            {/* Top Imperial Seal Header */}
            <div className="bg-red-950/95 border-b border-yellow-500/30 px-4 py-2.5 flex items-center justify-between text-yellow-300 text-xs">
              <span className="flex items-center gap-1.5 font-bold">
                <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                <span>{language === 'id' ? `圣旨敕令 // KREDENSIAL KEHORMATAN ${cert.year}` : `圣旨敕令 // IMPERIAL HONORS ${cert.year}`}</span>
              </span>
              <span className="text-yellow-400 font-bold text-[10px] bg-red-900/60 px-2 py-0.5 rounded-sm border border-yellow-500/30">
                {language === 'id' ? '御印 · TERVERIFIKASI' : '御印 · VERIFIED'}
              </span>
            </div>

            {/* Certificate Preview Image */}
            <div className="relative aspect-video w-full bg-red-950 overflow-hidden border-b border-yellow-500/20">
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
                <div className="w-full h-full flex flex-col items-center justify-center text-yellow-400/40">
                  <Scroll className="w-12 h-12 mb-1" />
                  <span className="text-[10px] uppercase tracking-widest">IMPERIAL MANDATE</span>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="text-[11px] font-bold text-yellow-400 uppercase tracking-wider mb-1 font-mono">
                  {cert.issuer}
                </div>
                <h3 className="text-base font-bold text-amber-100 group-hover:text-yellow-300 transition-colors line-clamp-2">
                  {title}
                </h3>
                {shortDesc && (
                  <p className="text-xs text-amber-200/70 mt-2 line-clamp-2 leading-relaxed">
                    {shortDesc}
                  </p>
                )}
              </div>

              {/* Imperial Seal Footer */}
              <div className="pt-3 border-t border-yellow-500/20 flex items-center justify-between text-xs text-yellow-300">
                <span className="font-semibold flex items-center gap-1 group-hover:underline">
                  <span>{language === 'id' ? 'Buka Titah Resmi (皇谕)' : '查阅皇谕敕令 · VIEW'}</span>
                </span>
                <span className="text-[10px] text-amber-400/70 font-mono">
                  {cert.validUntil ? (language === 'id' ? `Masa: ${cert.validUntil}` : `期至: ${cert.validUntil}`) : (language === 'id' ? 'Permanen' : '永久有效')}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
