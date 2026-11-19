"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Send, Loader2, CheckCircle2, CloudRain, Mail, MessageCircle, Github, Linkedin, Sparkles } from 'lucide-react';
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
  const waLink = waNumber ? `https://wa.me/${waNumber.startsWith('0') ? '62' + waNumber.slice(1) : waNumber}` : null;

  return (
    <div className="w-full text-[#14271e] space-y-6">
      {/* Quick Direct Connect Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {profile.email && (
          <a
            href={`mailto:${profile.email}`}
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#cfded4] hover:border-[#1f7a52]/60 hover:shadow-xs transition-all group min-h-[44px]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#f0f4f1] border border-[#cfded4] text-[#1f7a52] flex items-center justify-center shrink-0 group-hover:bg-[#1f7a52] group-hover:text-white transition-colors">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold text-[#5b7165] uppercase tracking-wider">Email</span>
              <span className="block text-xs font-semibold text-[#14271e] truncate">{profile.email}</span>
            </div>
          </a>
        )}

        {waLink && (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#cfded4] hover:border-[#1f7a52]/60 hover:shadow-xs transition-all group min-h-[44px]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#f0f4f1] border border-[#cfded4] text-[#1f7a52] flex items-center justify-center shrink-0 group-hover:bg-[#1f7a52] group-hover:text-white transition-colors">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold text-[#5b7165] uppercase tracking-wider">WhatsApp</span>
              <span className="block text-xs font-semibold text-[#14271e] truncate">
                {language === 'id' ? 'Respons Cepat' : 'Fast Response'}
              </span>
            </div>
          </a>
        )}

        {profile.github && (
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#cfded4] hover:border-[#1f7a52]/60 hover:shadow-xs transition-all group min-h-[44px]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#f0f4f1] border border-[#cfded4] text-[#1f7a52] flex items-center justify-center shrink-0 group-hover:bg-[#1f7a52] group-hover:text-white transition-colors">
              <Github className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold text-[#5b7165] uppercase tracking-wider">GitHub</span>
              <span className="block text-xs font-semibold text-[#14271e] truncate">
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
            className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#cfded4] hover:border-[#1f7a52]/60 hover:shadow-xs transition-all group min-h-[44px]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#f0f4f1] border border-[#cfded4] text-[#1f7a52] flex items-center justify-center shrink-0 group-hover:bg-[#1f7a52] group-hover:text-white transition-colors">
              <Linkedin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[10px] font-bold text-[#5b7165] uppercase tracking-wider">LinkedIn</span>
              <span className="block text-xs font-semibold text-[#14271e] truncate">
                {language === 'id' ? 'Koneksi Profesional' : 'Professional Profile'}
              </span>
            </div>
          </a>
        )}
      </div>

      {/* Main Correspondence Desk Form */}
      <div className="rounded-2xl border border-[#cfded4] bg-white shadow-xs overflow-hidden">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-[#cfded4] flex flex-wrap items-center justify-between text-xs uppercase bg-[#f0f4f1] gap-2">
          <span className="font-bold tracking-wider text-[#1f7a52] flex items-center gap-1.5">
            <CloudRain className="w-3.5 h-3.5" />
            <span>{language === 'id' ? 'MEJA KORESPONDENSI KOTA HUJAN' : 'RAIN CITY INQUIRY PAVILION'}</span>
          </span>
          <span className="text-[#5b7165] text-[11px] font-semibold">
            {language === 'id' ? `Penerima: ${profile.name}` : `Addressed to: ${profile.name}`}
          </span>
        </div>

        {/* Contact Form */}
        <div className="p-6 sm:p-10 space-y-8">
          <form onSubmit={onSubmit} className="space-y-6">
            <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#5b7165]">
                  {language === 'id' ? 'Nama Pengirim / Organisasi' : 'Sender Identity / Company'}
                </label>
                <Input
                  required
                  name="name"
                  placeholder={language === 'id' ? 'Contoh: Alex Pratama, Recruiter Tech...' : 'e.g. Alex Pratama, Tech Lead...'}
                  className="rounded-xl border border-[#cfded4] focus:border-[#1f7a52] focus:ring-1 focus:ring-[#1f7a52] bg-[#f0f4f1] text-sm text-[#14271e] h-12"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#5b7165]">
                  {language === 'id' ? 'Alamat Email' : 'Email Address'}
                </label>
                <Input
                  required
                  type="email"
                  name="email"
                  placeholder="alex@example.com"
                  className="rounded-xl border border-[#cfded4] focus:border-[#1f7a52] focus:ring-1 focus:ring-[#1f7a52] bg-[#f0f4f1] text-sm text-[#14271e] h-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#5b7165]">
                {language === 'id' ? 'Urgensi & Pokok Pesan' : 'Subject / Inquired Topic'}
              </label>
              <Input
                name="subject"
                placeholder={language === 'id' ? 'Tawaran Magang / Diskusi Proyek Website / Konsultasi UI' : 'Internship Opportunity / Project Inquiry / UI Consultation'}
                className="rounded-xl border border-[#cfded4] focus:border-[#1f7a52] focus:ring-1 focus:ring-[#1f7a52] bg-[#f0f4f1] text-sm text-[#14271e] h-12"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#5b7165]">
                {language === 'id' ? 'Isi Narasi Kolaborasi' : 'Message Narrative'}
              </label>
              <Textarea
                required
                name="message"
                rows={5}
                placeholder={language === 'id' ? 'Tuliskan deskripsi proyek, timeline, atau gagasan yang ingin Anda diskusikan bersama...' : 'Share your project vision, timeline, or discussion topics...'}
                className="rounded-xl border border-[#cfded4] focus:border-[#1f7a52] focus:ring-1 focus:ring-[#1f7a52] bg-[#f0f4f1] text-sm text-[#14271e] p-4 resize-none leading-relaxed"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-[11px] text-[#5b7165]">
                {language === 'id'
                  ? 'Pesan terenkripsi dan diteruskan langsung ke email & WhatsApp resmi Nara Andra Tyaga.'
                  : 'Messages are securely encrypted and forwarded directly to Nara Andra Tyaga.'}
              </p>

              <button
                type="submit"
                disabled={isSubmitting || isSuccess}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-[#1f7a52] hover:bg-[#186342] text-white font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 shadow-md shadow-[#1f7a52]/25 min-h-[44px]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{language === 'id' ? 'Mengirim...' : 'Sending...'}</span>
                  </>
                ) : isSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>{language === 'id' ? 'Terkirim!' : 'Sent!'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{language === 'id' ? 'Kirim Pesan Kolaborasi' : 'Dispatch Message'}</span>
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

