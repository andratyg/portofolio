"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Send, Loader2, CheckCircle2, Mail, MessageCircle, Github, Linkedin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const BogorPavilionContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  const waNumber = profile.whatsapp ? profile.whatsapp.replace(/[^0-9]/g, '') : '';
  const waLink = waNumber
    ? `https://wa.me/${waNumber.startsWith('0') ? '62' + waNumber.slice(1) : waNumber}`
    : null;

  return (
    <div className="w-full text-[#f2f6f3] space-y-6">
      {/* Quick Direct Connect Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {profile.email && (
          <a
            href={`mailto:${profile.email}`}
            className="flex items-center gap-3 p-3.5 min-h-[48px] border border-white/12 bg-[#0d130f] hover:border-[#34d399]/55 hover:bg-[#141e18] transition-colors group"
          >
            <div className="w-9 h-9 bg-[#14221a] border border-white/12 text-[#6ee7b7] flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold text-[#9eb2a4] uppercase tracking-wider">Email</span>
              <span className="block text-xs font-semibold text-[#f2f6f3] truncate">{profile.email}</span>
            </div>
          </a>
        )}

        {waLink && (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3.5 min-h-[48px] border border-white/12 bg-[#0d130f] hover:border-[#34d399]/55 hover:bg-[#141e18] transition-colors group"
          >
            <div className="w-9 h-9 bg-[#14221a] border border-white/12 text-[#6ee7b7] flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold text-[#9eb2a4] uppercase tracking-wider">WhatsApp</span>
              <span className="block text-xs font-semibold text-[#f2f6f3] truncate">
                {language === 'id' ? 'Respons Cepat' : 'Direct Response'}
              </span>
            </div>
          </a>
        )}

        {profile.github && (
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3.5 min-h-[48px] border border-white/12 bg-[#0d130f] hover:border-[#34d399]/55 hover:bg-[#141e18] transition-colors group"
          >
            <div className="w-9 h-9 bg-[#14221a] border border-white/12 text-[#6ee7b7] flex items-center justify-center shrink-0">
              <Github className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold text-[#9eb2a4] uppercase tracking-wider">GitHub</span>
              <span className="block text-xs font-semibold text-[#f2f6f3] truncate">
                {language === 'id' ? 'Arsip Kode' : 'Code Repository'}
              </span>
            </div>
          </a>
        )}

        {profile.linkedin && (
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3.5 min-h-[48px] border border-white/12 bg-[#0d130f] hover:border-[#34d399]/55 hover:bg-[#141e18] transition-colors group"
          >
            <div className="w-9 h-9 bg-[#14221a] border border-white/12 text-[#6ee7b7] flex items-center justify-center shrink-0">
              <Linkedin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold text-[#9eb2a4] uppercase tracking-wider">LinkedIn</span>
              <span className="block text-xs font-semibold text-[#f2f6f3] truncate">
                {language === 'id' ? 'Profil Profesional' : 'Professional Profile'}
              </span>
            </div>
          </a>
        )}
      </div>

      {/* Main Architectural Correspondence Form */}
      <div className="border border-white/12 bg-[#0d130f] shadow-xl">
        <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between text-xs uppercase tracking-[0.16em]">
          <span className="font-bold text-[#6ee7b7]">
            {language === 'id' ? 'Kirim Pesan Langsung' : 'Direct Inquiry Dispatch'}
          </span>
          <span className="text-[#9eb2a4] text-[11px] font-semibold">
            {language === 'id' ? `Kepada: ${profile.name}` : `To: ${profile.name}`}
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <form onSubmit={onSubmit} className="space-y-5">
            <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9eb2a4] block">
                  {language === 'id' ? 'Nama Lengkap / Organisasi' : 'Full Name / Organization'}
                </label>
                <Input
                  required
                  name="name"
                  placeholder={language === 'id' ? 'Nama Anda...' : 'Your Name...'}
                  className="rounded-sm border border-white/15 focus:border-[#34d399] focus:ring-1 focus:ring-[#34d399] bg-[#060907] text-sm text-[#f2f6f3] placeholder:text-[#9eb2a4]/65 h-12"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9eb2a4] block">
                  {language === 'id' ? 'Alamat Email' : 'Email Address'}
                </label>
                <Input
                  required
                  type="email"
                  name="email"
                  placeholder="email@example.com"
                  className="rounded-sm border border-white/15 focus:border-[#34d399] focus:ring-1 focus:ring-[#34d399] bg-[#060907] text-sm text-[#f2f6f3] placeholder:text-[#9eb2a4]/65 h-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9eb2a4] block">
                {language === 'id' ? 'Topik Diskusi' : 'Topic / Subject'}
              </label>
              <Input
                name="subject"
                placeholder={language === 'id' ? 'Magang / Pembuatan Website / Kolaborasi' : 'Internship / Web Project / Collaboration'}
                className="rounded-sm border border-white/15 focus:border-[#34d399] focus:ring-1 focus:ring-[#34d399] bg-[#060907] text-sm text-[#f2f6f3] placeholder:text-[#9eb2a4]/65 h-12"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9eb2a4] block">
                {language === 'id' ? 'Pesan Anda' : 'Message'}
              </label>
              <Textarea
                required
                name="message"
                rows={4}
                placeholder={language === 'id' ? 'Tuliskan pesan atau ringkasan proyek Anda...' : 'Write your message or project overview here...'}
                className="rounded-sm border border-white/15 focus:border-[#34d399] focus:ring-1 focus:ring-[#34d399] bg-[#060907] text-sm text-[#f2f6f3] placeholder:text-[#9eb2a4]/65 p-4 resize-none leading-relaxed"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-[#9eb2a4]">
                {language === 'id'
                  ? 'Pesan terkirim langsung ke email dan kanal resmi Nara Andra Tyaga.'
                  : 'Dispatched directly to Nara Andra Tyaga via verified channels.'}
              </p>

              <button
                type="submit"
                disabled={isSubmitting || isSuccess}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[46px] rounded-sm bg-[#f2f6f3] hover:bg-[#34d399] text-[#060907] hover:text-[#05120b] font-bold text-xs uppercase tracking-[0.14em] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{language === 'id' ? 'Mengirim...' : 'Sending...'}</span>
                  </>
                ) : isSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{language === 'id' ? 'Terkirim' : 'Dispatched'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{language === 'id' ? 'Kirim Pesan' : 'Dispatch Message'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
