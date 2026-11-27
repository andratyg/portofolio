"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Mail, Send, Loader2, CheckCircle2, Clock } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { MagneticButton } from '@/components/motion/MagneticButton';

export const TerminalConsoleContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  return (
    <div className="w-full font-sans text-[#f7f5fc]">
      <div className="rounded-2xl border border-[#5b4891]/55 bg-[#17112b]/95 shadow-[0_24px_60px_rgba(6,4,14,0.85)] overflow-hidden relative">
        {/* Top warm amber accent highlight */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent"
        />

        {/* Contact Header Bar */}
        <div className="bg-[#1e1636]/90 border-b border-[#3d2f66]/80 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-amber-300 font-bold uppercase tracking-wider">
            <Mail className="w-4 h-4 text-amber-400" />
            <span>
              {language === 'id' ? 'Kirim Pesan / Tawaran Kerjasama' : 'Send Message / Project Inquiry'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#c4bddb] font-semibold">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>{language === 'id' ? 'Kotak Masuk Aktif' : 'Inbox Ready'}</span>
          </div>
        </div>

        {/* Contact Form Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1 text-xs sm:text-sm text-[#c4bddb]">
            <p className="font-semibold text-white">
              {language === 'id'
                ? 'Ada ide proyek, tawaran magang, atau ingin berdiskusi? Jangan ragu untuk menghubungi saya.'
                : 'Have a project idea, internship inquiry, or want to connect? Feel free to reach out.'}
            </p>
            <p className="text-[#b5acd1] text-xs">
              {language === 'id'
                ? `Pesan akan langsung terkirim ke: ${profile.email || 'andra@portofolio.local'}`
                : `Messages will be delivered directly to: ${profile.email || 'andra@portofolio.local'}`}
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="dark-contact-name" className="text-xs text-[#d9d2ec] font-semibold block">
                  {language === 'id' ? 'Nama Lengkap Anda *' : 'Your Full Name *'}
                </label>
                <Input
                  id="dark-contact-name"
                  required
                  name="name"
                  placeholder={language === 'id' ? 'Nama Anda' : 'Your Name'}
                  className="bg-[#0e0a1a] border-[#4c3d75]/60 text-white placeholder:text-[#b5acd1]/60 rounded-xl focus:border-amber-400 font-sans text-xs sm:text-sm h-11"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="dark-contact-email" className="text-xs text-[#d9d2ec] font-semibold block">
                  {language === 'id' ? 'Alamat Email Anda *' : 'Your Email Address *'}
                </label>
                <Input
                  id="dark-contact-email"
                  required
                  type="email"
                  name="email"
                  placeholder="email@example.com"
                  className="bg-[#0e0a1a] border-[#4c3d75]/60 text-white placeholder:text-[#b5acd1]/60 rounded-xl focus:border-amber-400 font-sans text-xs sm:text-sm h-11"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dark-contact-message" className="text-xs text-[#d9d2ec] font-semibold block">
                {language === 'id' ? 'Pesan atau Kebutuhan Anda *' : 'Your Message or Inquiry *'}
              </label>
              <Textarea
                id="dark-contact-message"
                required
                rows={5}
                name="message"
                placeholder={
                  language === 'id'
                    ? 'Tuliskan kebutuhan proyek web, tawaran kerja, atau pertanyaan Anda di sini...'
                    : 'Write your web project inquiry, job opportunity, or message here...'
                }
                className="bg-[#0e0a1a] border-[#4c3d75]/60 text-white placeholder:text-[#b5acd1]/60 rounded-xl focus:border-amber-400 font-sans text-xs sm:text-sm resize-none"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-[#b5acd1] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {language === 'id'
                    ? 'Respons cepat dalam kurun waktu 1x24 jam kerja'
                    : 'Prompt response within 24 business hours'}
                </span>
              </div>

              <MagneticButton strength={0.2} maxOffset={8}>
                <button
                  type="submit"
                  disabled={isSubmitting || isSuccess}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[44px] bg-white text-[#0e0a1a] hover:bg-amber-400 font-sans font-bold text-xs uppercase tracking-[0.14em] rounded-sm shadow-[0_8px_24px_rgba(255,255,255,0.12)] cursor-pointer transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{language === 'id' ? 'Sedang Mengirim...' : 'Sending...'}</span>
                    </>
                  ) : isSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>{language === 'id' ? 'Pesan Terkirim!' : 'Message Sent!'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{language === 'id' ? 'Kirim Pesan Sekarang' : 'Send Message'}</span>
                    </>
                  )}
                </button>
              </MagneticButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
