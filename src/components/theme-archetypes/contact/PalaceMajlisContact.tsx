"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Send, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const PalaceMajlisContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  return (
    <div className="w-full font-serif text-amber-100">
      <div className="rounded-2xl bg-gradient-to-b from-[#0b2416]/95 to-[#05140c]/95 border-2 border-yellow-500/40 shadow-2xl overflow-hidden p-6 sm:p-10 relative">
        {/* Majlis Star Watermark in corner */}
        <div className="absolute top-3 right-4 text-yellow-500/10 text-6xl pointer-events-none select-none">
          ۞
        </div>

        {/* Palace Guestbook Header */}
        <div className="pb-6 border-b border-yellow-500/20 flex items-center justify-between text-xs text-yellow-300">
          <div className="flex items-center gap-2">
            <span className="text-yellow-400 font-bold">۞</span>
            <span className="font-bold">
              {language === 'id' ? 'BUKU TAMU MAJLIS // RISALAH TERTULIS' : 'MAJLIS GUESTBOOK // WRITTEN DISPATCH'}
            </span>
          </div>
          <span className="text-[11px] text-emerald-400 font-sans font-bold bg-emerald-950 px-2.5 py-0.5 rounded-md border border-yellow-500/20">
            TAFAḌḌAL
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} className="pt-6 space-y-5">
          <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-yellow-300">
                {language === 'id' ? 'Nama Tamu Agung :' : 'Honored Guest Name :'}
              </label>
              <Input
                required
                name="name"
                placeholder={language === 'id' ? 'Nama Anda' : 'Your Name'}
                className="rounded-xl border border-yellow-500/30 bg-[#07190f] text-amber-100 h-12 text-sm focus:border-yellow-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-yellow-300">
                {language === 'id' ? 'Alamat Korespondensi (Email) :' : 'Email Correspondence :'}
              </label>
              <Input
                required
                type="email"
                name="email"
                placeholder="guest@majlis.net"
                className="rounded-xl border border-yellow-500/30 bg-[#07190f] text-amber-100 h-12 text-sm focus:border-yellow-400"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-yellow-300">
              {language === 'id' ? 'Isi Risalah / Salam :' : 'Message & Greetings :'}
            </label>
            <Textarea
              required
              rows={5}
              name="message"
              placeholder={language === 'id' ? 'Tuliskan salam dan maksud tujuan Anda...' : 'Inscribe your courteous message...'}
              className="rounded-xl border border-yellow-500/30 bg-[#07190f] text-amber-100 text-sm focus:border-yellow-400 resize-none"
            />
          </div>

          <div className="pt-3 border-t border-yellow-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-amber-300/70">
              {language === 'id' ? `Disampaikan langsung kepada ${profile.name}` : `Presented directly to ${profile.name}`}
            </span>

            <Button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className="w-full sm:w-auto px-8 h-12 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-emerald-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-yellow-500/20 gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{language === 'id' ? 'Mengirimkan Risalah...' : 'Transmitting Dispatch...'}</span>
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{language === 'id' ? 'Risalah Diterima ۞' : 'Dispatch Recorded ۞'}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{language === 'id' ? 'Kirim Risalah Majlis' : 'Transmit Majlis Dispatch'}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
