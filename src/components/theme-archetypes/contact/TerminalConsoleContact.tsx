"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Mail, Send, Loader2, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const TerminalConsoleContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  return (
    <div className="w-full font-sans text-slate-200">
      <div className="rounded-2xl border border-primary/30 bg-slate-950/95 shadow-[0_0_40px_rgba(34,197,94,0.12)] overflow-hidden">
        {/* Contact Header Bar */}
        <div className="bg-slate-900/90 border-b border-slate-800 px-5 sm:px-6 py-3.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-sky-400 font-semibold">
            <Mail className="w-4 h-4 text-primary" />
            <span>
              {language === 'id' ? 'Kirim Pesan / Tawaran Kerjasama' : 'Send Message / Project Inquiry'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>{language === 'id' ? 'Kotak Masuk Aktif' : 'Inbox Ready & Active'}</span>
          </div>
        </div>

        {/* Contact Form Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1 text-xs sm:text-sm text-slate-300">
            <p className="font-medium text-white">
              {language === 'id' 
                ? 'Ada ide proyek, tawaran magang, atau ingin berdiskusi? Jangan ragu untuk menghubungi saya.' 
                : 'Have a project idea, internship inquiry, or want to connect? Feel free to reach out.'}
            </p>
            <p className="text-slate-400 text-xs">
              {language === 'id' 
                ? `Pesan akan langsung terkirim ke: ${profile.email || 'andra@portofolio.local'}` 
                : `Messages will be delivered directly to: ${profile.email || 'andra@portofolio.local'}`}
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-semibold block">
                  {language === 'id' ? 'Nama Lengkap Anda *' : 'Your Full Name *'}
                </label>
                <Input
                  required
                  name="name"
                  placeholder={language === 'id' ? 'Contoh: Budi Santoso' : 'e.g. John Doe'}
                  className="bg-slate-900/80 border-slate-800 text-white placeholder:text-slate-500 rounded-xl focus:border-primary font-sans text-xs sm:text-sm h-11"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-semibold block">
                  {language === 'id' ? 'Alamat Email Anda *' : 'Your Email Address *'}
                </label>
                <Input
                  required
                  type="email"
                  name="email"
                  placeholder={language === 'id' ? 'nama@perusahaan.com' : 'john@company.com'}
                  className="bg-slate-900/80 border-slate-800 text-white placeholder:text-slate-500 rounded-xl focus:border-primary font-sans text-xs sm:text-sm h-11"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-semibold block">
                {language === 'id' ? 'Pesan atau Kebutuhan Anda *' : 'Your Message or Inquiry *'}
              </label>
              <Textarea
                required
                rows={5}
                name="message"
                placeholder={language === 'id' 
                  ? 'Ceritakan kebutuhan proyek web, tawaran kerja, atau pertanyaan Anda di sini...' 
                  : 'Tell me about your web project, job inquiry, or question here...'}
                className="bg-slate-900/80 border-slate-800 text-white placeholder:text-slate-500 rounded-xl focus:border-primary font-sans text-xs sm:text-sm resize-none"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sky-400" />
                <span>
                  {language === 'id' 
                    ? 'Respons cepat dalam kurun waktu 1x24 jam kerja' 
                    : 'Prompt response within 24 business hours'}
                </span>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting || isSuccess}
                className="w-full sm:w-auto px-6 h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-bold text-xs sm:text-sm rounded-xl shadow-[0_0_20px_rgba(59,130,246,0.3)] gap-2 cursor-pointer transition-all hover:scale-[1.02]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{language === 'id' ? 'Sedang Mengirim Pesan...' : 'Sending Message...'}</span>
                  </>
                ) : isSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{language === 'id' ? 'Pesan Berhasil Terkirim!' : 'Message Sent Successfully!'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{language === 'id' ? 'Kirim Pesan Sekarang' : 'Send Message Now'}</span>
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
