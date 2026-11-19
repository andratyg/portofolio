"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Send, Loader2, CheckCircle2, Snowflake, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const CabinFiresideContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  return (
    <div className="w-full font-serif text-slate-100">
      <div className="rounded-2xl bg-gradient-to-b from-[#0e2518]/95 to-[#06170d]/95 border-2 border-emerald-500/30 shadow-2xl overflow-hidden p-6 sm:p-10 relative">
        {/* Architectural Snowflake watermark */}
        <div className="absolute top-2 right-4 text-emerald-400/10 pointer-events-none select-none">
          <Snowflake className="w-28 h-28 stroke-[1] animate-spin-slow" />
        </div>

        {/* Holiday Cabin Header */}
        <div className="pb-6 border-b border-emerald-500/20 flex items-center justify-between text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <Snowflake className="w-4 h-4 text-cyan-300 animate-spin-slow" />
            <span className="font-bold">
              {language === 'id'
                ? 'MEJA PONDOK PERAPIAN // KORESPONDENSI MUSIM DINGIN'
                : 'FIRESIDE CABIN DESK // HOLIDAY CORRESPONDENCE'}
            </span>
          </div>
          <span className="text-[11px] text-rose-300 font-bold bg-rose-950/80 px-2.5 py-0.5 rounded-full border border-rose-500/30 flex items-center gap-1">
            <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span>{language === 'id' ? 'PERAPIAN HANGAT' : 'WARM HEARTH'}</span>
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} className="pt-6 space-y-5">
          <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-emerald-200">
                {language === 'id' ? 'Nama Pengirim :' : 'Visitor Name :'}
              </label>
              <Input
                required
                name="name"
                placeholder={language === 'id' ? 'Nama Anda' : 'Your Name'}
                className="rounded-xl border border-emerald-500/30 bg-[#081b10] text-slate-100 h-12 text-sm focus:border-rose-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-emerald-200">
                {language === 'id' ? 'Alamat Email :' : 'Email Address :'}
              </label>
              <Input
                required
                type="email"
                name="email"
                placeholder="developer@fireside.cabin"
                className="rounded-xl border border-emerald-500/30 bg-[#081b10] text-slate-100 h-12 text-sm focus:border-rose-400"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-emerald-200">
              {language === 'id' ? 'Pesan Liburan :' : 'Holiday Message :'}
            </label>
            <Textarea
              required
              rows={5}
              name="message"
              placeholder={language === 'id' ? 'Tuliskan salam hangat atau pesan kerjasama Anda...' : 'Write your warm message or project inquiry...'}
              className="rounded-xl border border-emerald-500/30 bg-[#081b10] text-slate-100 text-sm focus:border-rose-400 resize-none"
            />
          </div>

          <div className="pt-3 border-t border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-emerald-300/70 font-mono">
              {language === 'id'
                ? `Salam hangat terkirim langsung ke ${profile.name}`
                : `Warm greetings delivered to ${profile.name}`}
            </span>

            <Button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className="w-full sm:w-auto px-8 h-12 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-700/30 border border-rose-500/30 gap-2 transition-all hover:scale-105 active:scale-95"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{language === 'id' ? 'Mengirimkan Pesan...' : 'Sending Message...'}</span>
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{language === 'id' ? 'Pesan Terkirim dengan Hangat' : 'Delivered to Fireside Desk'}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{language === 'id' ? 'Kirim Pesan Kerjasama' : 'Send Message'}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
