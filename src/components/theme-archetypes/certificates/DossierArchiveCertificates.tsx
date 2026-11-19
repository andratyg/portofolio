"use client";

import React from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Award, Eye, ExternalLink, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';
import { StampBadge } from '@/components/common/StampBadge';
import { PaperClip } from '@/components/common/PaperClip';

export const DossierArchiveCertificates: React.FC<ThemeCertificatesVariantProps> = ({
  certificates,
  language,
  onSelectCertificate,
}) => {
  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 font-mono text-stone-900">
      {certificates.map((cert, idx) => {
        const title = (language === 'id' ? cert.titleId : (cert.titleEn || cert.titleId)) || cert.titleId || 'Sertifikat';
        const shortDesc = (language === 'id' ? cert.shortDescriptionId : (cert.shortDescriptionEn || cert.shortDescriptionId)) || '';
        const docRef = `DOC-CRT-${idx + 1 < 10 ? `0${idx + 1}` : idx + 1}`;

        return (
          <motion.div
            key={cert.id || idx}
            whileHover={{ y: -4, scale: 1.01 }}
            onClick={() => onSelectCertificate(cert)}
            className="cursor-pointer relative rounded-xs border-2 border-stone-800/15 bg-white shadow-[0_6px_20px_rgba(0,0,0,0.06)] hover:border-stone-800/40 hover:shadow-[0_12px_28px_rgba(0,0,0,0.12)] transition-all flex flex-col justify-between overflow-hidden group"
          >
            <PaperClip position="top-right" variant="silver" size="sm" />

            {/* Document Header Bar */}
            <div className="bg-stone-100 border-b border-stone-300 px-3.5 py-2 flex items-center justify-between text-xs text-stone-700">
              <span className="font-black text-amber-950 uppercase text-[11px]">
                {docRef}
              </span>
              <StampBadge text={language === 'id' ? 'TERVERIFIKASI' : 'VERIFIED'} variant="red" size="sm" rotation={-3} />
            </div>

            {/* Certificate Preview Image */}
            <div className="relative aspect-video w-full bg-stone-100 overflow-hidden border-b border-stone-200">
              {cert.imageUrl ? (
                <Image
                  src={cert.imageUrl}
                  alt={title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300 contrast-[1.05]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 bg-stone-50">
                  <Award className="w-10 h-10 mb-1 opacity-50" />
                  <span className="text-[10px] uppercase font-bold tracking-widest">
                    {language === 'id' ? 'SEGEL RESMI' : 'OFFICIAL SEAL'}
                  </span>
                </div>
              )}
            </div>

            {/* Certificate Body Details */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="text-sm font-black uppercase text-stone-900 group-hover:text-red-800 transition-colors leading-snug line-clamp-2">
                  {title}
                </h3>
                <p className="text-[11px] font-bold text-amber-900 mt-1 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-700" />
                  <span>{cert.issuer}</span>
                  <span>·</span>
                  <span>{cert.year}</span>
                </p>
                {shortDesc && (
                  <p className="font-sans text-xs text-stone-600 line-clamp-2 mt-2 leading-relaxed">
                    {shortDesc}
                  </p>
                )}
              </div>

              {/* Action inspect */}
              <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-600">
                <span className="text-[10px] uppercase font-semibold text-stone-500">
                  {language === 'id' ? `MASA: ${cert.validUntil || 'SEUMUR HIDUP'}` : `EXP: ${cert.validUntil || 'LIFETIME'}`}
                </span>
                <span className="font-black text-stone-900 group-hover:text-red-800 transition-colors flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{language === 'id' ? 'INSPEKSI DOKUMEN' : 'INSPECT'}</span>
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
