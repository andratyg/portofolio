"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Send, Loader2, CheckCircle2, Compass, Waves } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const CoastalBottleContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  return (
    <div className="w-full font-sans text-slate-800 dark:text-slate-100">
      <div className="rounded-[2.5rem] bg-white/95 dark:bg-slate-900/90 border-2 border-orange-300/60 dark:border-orange-500/30 shadow-xl shadow-orange-500/10 overflow-hidden p-6 sm:p-10">
        {/* Coastal Swell Header */}
        <div className="pb-6 border-b border-orange-200/50 dark:border-orange-950 flex items-center justify-between text-xs font-semibold text-orange-600 dark:text-orange-400">
          <div className="flex items-center gap-2">
            <Waves className="w-4 h-4 text-orange-500" />
            <span className="font-bold">
              {language === 'id' ? 'Pesan dalam Botol Pesisir // Pengiriman Ombak' : 'Coastal Message in a Bottle // Swell Dispatch'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] bg-orange-100 dark:bg-orange-950 px-2.5 py-0.5 rounded-full">
            <Compass className="w-3.5 h-3.5" />
            <span>{language === 'id' ? 'PASANG: MASUK' : 'TIDE: INCOMING'}</span>
          </div>
        </div>

        {/* Coastal Form Body */}
        <form onSubmit={onSubmit} className="pt-6 space-y-5">
          <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-orange-700 dark:text-orange-300">
                {language === 'id' ? 'Nama Pengirim' : 'Navigator Name'}
              </label>
              <Input
                required
                name="name"
                placeholder={language === 'id' ? 'Nama Anda' : 'Your Name'}
                className="rounded-2xl border border-orange-200 dark:border-orange-900 bg-orange-50/30 dark:bg-slate-800/40 h-12 text-sm focus:border-orange-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-orange-700 dark:text-orange-300">
                {language === 'id' ? 'Email Kontak' : 'Contact Frequency (Email)'}
              </label>
              <Input
                required
                type="email"
                name="email"
                placeholder="your.email@coast.sea"
                className="rounded-2xl border border-orange-200 dark:border-orange-900 bg-orange-50/30 dark:bg-slate-800/40 h-12 text-sm focus:border-orange-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-orange-700 dark:text-orange-300">
              {language === 'id' ? 'Pesan dalam Botol' : 'Bottle Message'}
            </label>
            <Textarea
              required
              rows={5}
              name="message"
              placeholder={language === 'id' ? 'Kirimkan pesan Anda melintasi ombak...' : 'Cast your message across the tide...'}
              className="rounded-2xl border border-orange-200 dark:border-orange-900 bg-orange-50/30 dark:bg-slate-800/40 text-sm focus:border-orange-500 resize-none"
            />
          </div>

          <div className="pt-3 border-t border-orange-100 dark:border-orange-950 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-orange-600/70 dark:text-orange-400/70 font-mono">
              {language === 'id' ? `Berlayar langsung menuju ${profile.name}` : `Drifting directly to ${profile.name}`}
            </span>

            <Button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className="w-full sm:w-auto px-8 h-12 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{language === 'id' ? 'Meluncurkan Botol...' : 'Launching Bottle...'}</span>
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{language === 'id' ? 'Mendarat di Pantai' : 'Reached The Shore'}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{language === 'id' ? 'Lepaskan Melintasi Ombak' : 'Cast Into The Wave'}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
