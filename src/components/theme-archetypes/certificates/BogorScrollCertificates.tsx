"use client";

import React, { useState, useMemo } from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Award, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { m as motion, AnimatePresence } from 'framer-motion';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const BogorScrollCertificates: React.FC<ThemeCertificatesVariantProps> = ({
  certificates,
  language,
  onSelectCertificate,
}) => {
  const { play } = useAudioFX();
  const [selectedIssuer, setSelectedIssuer] = useState<string>('all');

  // Extract unique issuers
  const issuers = useMemo(() => {
    const set = new Set<string>();
    certificates.forEach(c => {
      if (c.issuer) set.add(c.issuer);
    });
    return Array.from(set);
  }, [certificates]);

  const filteredCerts = useMemo(() => {
    if (selectedIssuer === 'all') return certificates;
    return certificates.filter(c => c.issuer?.toLowerCase() === selectedIssuer.toLowerCase());
  }, [certificates, selectedIssuer]);

  return (
    <div className="w-full space-y-6 font-sans">
      {/* Issuer Filter Chips */}
      {issuers.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 pb-2">
          <button
            type="button"
            onClick={() => {
              play('tab');
              setSelectedIssuer('all');
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border min-h-[38px] ${
              selectedIssuer === 'all'
                ? 'bg-[#1f7a52] text-white border-[#1f7a52] shadow-xs'
                : 'bg-white text-[#5b7165] border-[#cfded4] hover:border-[#1f7a52] hover:text-[#14271e]'
            }`}
          >
            {language === 'id' ? `Semua Penerbit (${certificates.length})` : `All Issuers (${certificates.length})`}
          </button>
          {issuers.map(issuer => {
            const count = certificates.filter(c => c.issuer === issuer).length;
            const isSelected = selectedIssuer === issuer;
            return (
              <button
                key={issuer}
                type="button"
                onClick={() => {
                  play('tab');
                  setSelectedIssuer(issuer);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border min-h-[38px] ${
                  isSelected
                    ? 'bg-[#1f7a52] text-white border-[#1f7a52] shadow-xs'
                    : 'bg-white text-[#5b7165] border-[#cfded4] hover:border-[#1f7a52] hover:text-[#14271e]'
                }`}
              >
                {issuer} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Grid of Certificates */}
      <motion.div layout className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredCerts.map((cert, idx) => {
            const title = (language === 'id' ? cert.titleId : (cert.titleEn || cert.titleId)) || cert.titleId || 'Sertifikat';
            const shortDesc = (language === 'id' ? cert.shortDescriptionId : (cert.shortDescriptionEn || cert.shortDescriptionId)) || '';
            const hasImage = typeof cert.imageUrl === 'string' && cert.imageUrl.trim().startsWith('http');
            const num = (idx + 1).toString().padStart(2, '0');

            return (
              <motion.div
                layout
                key={cert.id || idx}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                whileHover={{ y: -3 }}
                onClick={() => {
                  play('modal');
                  onSelectCertificate(cert);
                }}
                className="cursor-pointer rounded-2xl border border-[#cfded4] bg-white hover:border-[#1f7a52]/60 hover:shadow-[0_16px_36px_rgba(31,122,82,0.12)] transition-all duration-300 flex flex-col justify-between overflow-hidden group shadow-xs p-5 sm:p-6"
              >
                <div>
                  {/* Header Index */}
                  <div className="pb-3 mb-3.5 border-b border-[#cfded4] flex items-center justify-between text-xs text-[#5b7165]">
                    <span className="font-bold uppercase tracking-wider">
                      N° {num} · {language === 'id' ? 'PIAGAM KREDENSIAL' : 'CREDENTIAL RECORD'}
                    </span>
                    <span className="font-semibold text-[#1f7a52] bg-[#1f7a52]/10 border border-[#1f7a52]/20 px-2.5 py-0.5 rounded-full text-[10px]">
                      {cert.year || '2026'}
                    </span>
                  </div>

                  {/* Certificate Image */}
                  <div className="relative aspect-video w-full rounded-xl bg-[#e1ebe4] overflow-hidden mb-4 border border-[#cfded4]">
                    {hasImage ? (
                      <Image
                        src={cert.imageUrl}
                        alt={title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#5b7165]">
                        <Award className="w-8 h-8 mb-1 text-[#1f7a52]" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          {language === 'id' ? 'KREDENSIAL TERVERIFIKASI' : 'VERIFIED CREDENTIAL'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#1f7a52] mb-1">
                    {cert.issuer}
                  </div>

                  <h3 className="font-fraunces text-lg font-normal text-[#14271e] group-hover:text-[#1f7a52] transition-colors leading-snug">
                    {title}
                  </h3>

                  {shortDesc && (
                    <p className="mt-2 text-xs text-[#3b5346] line-clamp-2 leading-relaxed">
                      {shortDesc}
                    </p>
                  )}
                </div>

                {/* Footer Action */}
                <div className="mt-5 pt-3.5 border-t border-[#cfded4] flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{language === 'id' ? 'Terverifikasi' : 'Authenticated'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#1f7a52] group-hover:translate-x-1 transition-transform min-h-[44px] py-2">
                    <span>{language === 'id' ? 'Buka Piagam' : 'View Record'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

