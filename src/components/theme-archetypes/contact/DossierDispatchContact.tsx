"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Send, Loader2, CheckCircle2, Radio, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { StampBadge } from '@/components/common/StampBadge';

export const DossierDispatchContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  return (
    <div className="w-full font-mono text-stone-900">
      <div className="rounded-xs border-2 border-stone-800/25 bg-[#faf6ee] p-6 sm:p-8 shadow-[0_12px_36px_rgba(78,53,36,0.14)]">
        {/* Wire Header */}
        <div className="border-b-2 border-stone-800/20 pb-3.5 mb-6 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-red-700 animate-pulse" />
            <span className="font-black uppercase text-amber-950">
              {language === 'id' ? 'SALURAN KAWAT DISPOSISI // FORMULIR PAKET AMAN' : 'DISPATCH WIRE // SECURE PACKET FORM'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-stone-500">
              {language === 'id' ? 'TUJUAN:' : 'TARGET:'} {profile.email || 'naraandratyaga@smkwikrama.sch.id'}
            </span>
            <StampBadge text={language === 'id' ? 'TERENKRIPSI' : 'ENCRYPTED'} variant="red" size="sm" rotation={-3} />
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} className="space-y-5">
          <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
                {language === 'id' ? 'NAMA PENGIRIM' : 'SENDER CODENAME / NAME'}:
              </label>
              <Input
                required
                name="name"
                placeholder={language === 'id' ? 'Nama Anda / Instansi' : 'Your name / agency'}
                className="bg-white border-2 border-stone-400 focus:border-stone-900 rounded-xs text-stone-900 text-xs h-10 font-mono shadow-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
                {language === 'id' ? 'FREKUENSI EMAIL BALASAN' : 'RETURN EMAIL'}:
              </label>
              <Input
                required
                type="email"
                name="email"
                placeholder="operative@domain.com"
                className="bg-white border-2 border-stone-400 focus:border-stone-900 rounded-xs text-stone-900 text-xs h-10 font-mono shadow-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
              {language === 'id' ? 'ISI PESAN / DISPOSISI' : 'DISPATCH BRIEF / PAYLOAD'}:
            </label>
            <Textarea
              required
              name="message"
              rows={4}
              placeholder={
                language === 'id'
                  ? 'Ketikkan rincian proyek, tawaran pekerjaan, atau pesan kolaborasi Anda...'
                  : 'Enter project specifications, job opportunity brief, or collaboration proposal...'
              }
              className="bg-white border-2 border-stone-400 focus:border-stone-900 rounded-xs text-stone-900 text-xs font-mono shadow-xs leading-relaxed"
            />
          </div>

          {/* Feedback */}
          {isSuccess && (
            <div className="p-3 bg-emerald-100 border border-emerald-400 text-emerald-900 font-bold text-xs rounded-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>
                {language === 'id' 
                  ? 'Transmisi terkirim! Pesan berhasil diserahkan ke stasiun kerja.' 
                  : 'Transmission received! Message recorded to operator queue.'}
              </span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-stone-100 font-black uppercase text-xs rounded-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{language === 'id' ? 'MENGIRIMKAN...' : 'DISPATCHING...'}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>{language === 'id' ? 'KIRIMKAN DISPOSISI' : 'TRANSMIT WIRE'}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
