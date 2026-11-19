"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Send, Loader2, CheckCircle2, Sparkles, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const SpatialAirDropContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  return (
    <div className="w-full font-sans text-slate-900 dark:text-white">
      <div className="rounded-[2.5rem] bg-white/70 dark:bg-slate-900/60 backdrop-blur-2xl border-t border-t-white/95 border-x border-x-white/50 border-b border-b-white/20 shadow-[0_20px_50px_rgba(0,122,255,0.12)] overflow-hidden">
        {/* Dynamic Island Header Bar */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-white/40 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <MessageCircle className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {language === 'id' ? 'Formulir Pesan Spasial' : 'Spatial Message Dispatch'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-blue-600 font-semibold bg-blue-500/10 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{language === 'id' ? 'Saluran Siap' : 'Ready to Transmit'}</span>
          </div>
        </div>

        {/* Spatial Form Body */}
        <div className="p-6 sm:p-10 space-y-6">
          <form onSubmit={onSubmit} className="space-y-5">
            <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {language === 'id' ? 'Nama Pengirim' : 'Sender Name'}
                </label>
                <Input
                  required
                  name="name"
                  placeholder={language === 'id' ? 'misal: Budi Santoso' : 'e.g. Jane Doe'}
                  className="rounded-2xl border border-white/80 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 backdrop-blur-md h-12 text-sm focus:border-blue-500 shadow-inner"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {language === 'id' ? 'Alamat Email' : 'Email Address'}
                </label>
                <Input
                  required
                  type="email"
                  name="email"
                  placeholder={language === 'id' ? 'misal: budi@domain.com' : 'e.g. jane@domain.com'}
                  className="rounded-2xl border border-white/80 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 backdrop-blur-md h-12 text-sm focus:border-blue-500 shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {language === 'id' ? 'Isi Pesan' : 'Message Content'}
              </label>
              <Textarea
                required
                rows={5}
                name="message"
                placeholder={language === 'id' ? 'Ketik pesan Anda...' : 'Type your message...'}
                className="rounded-2xl border border-white/80 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 backdrop-blur-md text-sm focus:border-blue-500 shadow-inner resize-none"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-slate-400 font-mono">
                {language === 'id' ? `Penerima: ${profile.name}` : `Recipient: ${profile.name}`}
              </span>

              <Button
                type="submit"
                disabled={isSubmitting || isSuccess}
                className="w-full sm:w-auto px-7 h-12 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-lg shadow-blue-500/25 gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{language === 'id' ? 'Mengirim Transmisi...' : 'Sending...'}</span>
                  </>
                ) : isSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{language === 'id' ? 'Berhasil Terkirim' : 'Sent Successfully'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{language === 'id' ? 'Kirim Pesan Spatial' : 'Send Message'}</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
