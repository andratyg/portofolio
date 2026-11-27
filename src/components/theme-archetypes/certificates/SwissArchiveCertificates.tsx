"use client";

import React from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Award, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';
import { springs } from '@/components/motion/motion-config';

export const SwissArchiveCertificates: React.FC<ThemeCertificatesVariantProps> = ({
  certificates,
  language,
  onSelectCertificate,
}) => {
  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
      {certificates.map((cert, idx) => {
        const title =
          (language === 'id' ? cert.titleId : (cert.titleEn || cert.titleId)) ||
          cert.titleId ||
          'Sertifikat';
        const shortDesc =
          (language === 'id'
            ? cert.shortDescriptionId
            : (cert.shortDescriptionEn || cert.shortDescriptionId)) || '';
        const hasImage =
          typeof cert.imageUrl === 'string' && cert.imageUrl.trim().startsWith('http');
        const num = String(idx + 1).padStart(2, '0');

        return (
          <motion.button
            key={cert.id || idx}
            type="button"
            whileHover={{ y: -4 }}
            transition={springs.snappy}
            onClick={() => onSelectCertificate(cert)}
            className="text-left cursor-pointer rounded-2xl border border-[#bfdbfe] bg-white hover:border-[#0f5ba8]/60 transition-all duration-300 flex flex-col justify-between overflow-hidden group shadow-[0_12px_30px_-12px_rgba(15,91,168,0.12)] hover:shadow-[0_20px_44px_-12px_rgba(15,91,168,0.2)]"
          >
            <div className="w-full">
              {/* Top Coastal Credential Strip */}
              <div className="px-4 py-2.5 border-b border-[#e0f0fe] flex items-center justify-between text-xs bg-[#f8fbff]">
                <span className="font-bold text-[#0f5ba8] tabular-nums">
                  {num} · {language === 'id' ? 'Sertifikat' : 'Credential'}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#e0f0fe] text-[#0f5ba8] font-bold text-[11px] tabular-nums">
                  {cert.year}
                </span>
              </div>

              {/* Certificate Full-Color Preview Image */}
              <div className="relative aspect-video w-full bg-[#f0f7ff] overflow-hidden border-b border-[#e0f0fe]">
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
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#0f5ba8]/60 bg-[#f0f7ff]">
                    <Award className="w-10 h-10 mb-1.5 text-[#0f5ba8]/50" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#3d5678]">
                      {language === 'id' ? 'Kredensial Terverifikasi' : 'Verified Credential'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Body */}
            <div className="p-5 flex-1 w-full flex flex-col justify-between space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0f5ba8] mb-1">
                  {cert.issuer}
                </div>
                <h3 className="text-base font-bold text-[#0f1f38] group-hover:text-[#d13252] transition-colors line-clamp-2 leading-snug">
                  {title}
                </h3>
                {shortDesc && (
                  <p className="text-xs text-[#3d5678] mt-2 line-clamp-2 leading-relaxed">
                    {shortDesc}
                  </p>
                )}
              </div>

              {/* Footer Action */}
              <div className="pt-3 border-t border-[#e0f0fe] flex items-center justify-between text-xs">
                <span className="font-bold text-[#d13252] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>{language === 'id' ? 'Lihat Piagam' : 'Inspect Credential'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f5ba8]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{language === 'id' ? 'Terverifikasi' : 'Verified'}</span>
                </span>
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};
