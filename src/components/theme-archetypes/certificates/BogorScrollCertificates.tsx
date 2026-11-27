"use client";

import React, { useState, useMemo } from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Award, ArrowRight, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { m as motion, AnimatePresence } from 'framer-motion';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { springs } from '@/components/motion/motion-config';

export const BogorScrollCertificates: React.FC<ThemeCertificatesVariantProps> = ({
  certificates,
  language,
  onSelectCertificate,
}) => {
  const { play } = useAudioFX();
  const [selectedIssuer, setSelectedIssuer] = useState<string>('all');

  const issuers = useMemo(() => {
    const set = new Set<string>();
    certificates.forEach((c) => {
      if (c.issuer) set.add(c.issuer);
    });
    return Array.from(set);
  }, [certificates]);

  const filteredCerts = useMemo(() => {
    if (selectedIssuer === 'all') return certificates;
    return certificates.filter((c) => c.issuer?.toLowerCase() === selectedIssuer.toLowerCase());
  }, [certificates, selectedIssuer]);

  return (
    <div className="w-full space-y-6">
      {/* Issuer Filter Tabs */}
      {issuers.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 pb-2">
          <button
            type="button"
            onClick={() => {
              play('tab');
              setSelectedIssuer('all');
            }}
            className={`relative px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors border min-h-[44px] cursor-pointer ${
              selectedIssuer === 'all'
                ? 'text-[#05120b] border-[#34d399]'
                : 'bg-[#0d130f] text-[#9eb2a4] border-white/12 hover:border-white/30 hover:text-white'
            }`}
          >
            {selectedIssuer === 'all' && (
              <motion.div
                layoutId="bogorCertTabIndicator"
                className="absolute inset-0 bg-[#34d399] z-0"
                transition={springs.snappy}
              />
            )}
            <span className="relative z-10">
              {language === 'id' ? `Semua Penerbit (${certificates.length})` : `All Issuers (${certificates.length})`}
            </span>
          </button>

          {issuers.map((issuer) => {
            const count = certificates.filter((c) => c.issuer === issuer).length;
            const isSelected = selectedIssuer === issuer;
            return (
              <button
                key={issuer}
                type="button"
                onClick={() => {
                  play('tab');
                  setSelectedIssuer(issuer);
                }}
                className={`relative px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors border min-h-[44px] cursor-pointer ${
                  isSelected
                    ? 'text-[#05120b] border-[#34d399]'
                    : 'bg-[#0d130f] text-[#9eb2a4] border-white/12 hover:border-white/30 hover:text-white'
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="bogorCertTabIndicator"
                    className="absolute inset-0 bg-[#34d399] z-0"
                    transition={springs.snappy}
                  />
                )}
                <span className="relative z-10">
                  {issuer} ({count})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Grid of Credentials */}
      <motion.div layout className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredCerts.map((cert, idx) => {
            const title = (language === 'id' ? cert.titleId : (cert.titleEn || cert.titleId)) || cert.titleId || 'Sertifikat';
            const shortDesc = (language === 'id' ? cert.shortDescriptionId : (cert.shortDescriptionEn || cert.shortDescriptionId)) || '';
            const hasImage = typeof cert.imageUrl === 'string' && cert.imageUrl.trim().startsWith('http');
            const num = String(idx + 1).padStart(2, '0');

            return (
              <motion.div
                layout
                key={cert.id || idx}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={springs.smooth}
                whileHover={{ y: -4, transition: springs.snappy }}
                role="button"
                tabIndex={0}
                onClick={() => {
                  play('modal');
                  onSelectCertificate(cert);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    play('modal');
                    onSelectCertificate(cert);
                  }
                }}
                className="border border-white/12 bg-[#0d130f] hover:border-[#34d399]/55 p-5 sm:p-6 flex flex-col justify-between group cursor-pointer h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34d399]"
              >
                <div>
                  {/* Index & Year Row */}
                  <div className="pb-3 mb-3.5 border-b border-white/10 flex items-center justify-between text-xs text-[#9eb2a4]">
                    <span className="font-bold uppercase tracking-[0.16em] tabular-nums">
                      {num} / {language === 'id' ? 'Kredensial' : 'Record'}
                    </span>
                    <span className="font-bold text-[#6ee7b7] text-[11px] tabular-nums">
                      {cert.year || '2026'}
                    </span>
                  </div>

                  {/* Certificate Image Frame */}
                  <div className="relative aspect-video w-full bg-[#060907] overflow-hidden mb-4 border border-white/10">
                    {hasImage ? (
                      <Image
                        src={cert.imageUrl}
                        alt={title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover brightness-95 group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#9eb2a4]">
                        <Award className="w-8 h-8 mb-1 text-[#34d399]" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          {language === 'id' ? 'Kredensial Terverifikasi' : 'Verified Credential'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Title & Issuer */}
                  <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6ee7b7] mb-1">
                    {cert.issuer}
                  </div>
                  <h3 className="font-bold text-base sm:text-lg text-[#f2f6f3] group-hover:text-[#6ee7b7] transition-colors leading-snug">
                    {title}
                  </h3>

                  {shortDesc && (
                    <p className="mt-2 text-xs text-[#c7d4cb] line-clamp-2 leading-relaxed">
                      {shortDesc}
                    </p>
                  )}
                </div>

                {/* Action Footer */}
                <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6ee7b7]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#34d399]" />
                    <span>{language === 'id' ? 'Terverifikasi' : 'Verified'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-[#f2f6f3] group-hover:text-[#6ee7b7] transition-colors min-h-[44px] py-2">
                    <span>{language === 'id' ? 'Buka Piagam' : 'Inspect'}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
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
