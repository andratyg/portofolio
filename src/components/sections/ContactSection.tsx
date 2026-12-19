"use client";

import React, { useCallback, useState } from 'react';
import { useLanguage } from '@/components/providers/LanguageContext';
import { DOSSIER_DATA } from '@/data/dossierData';
import { StampBadge } from '@/components/common/StampBadge';
import { StickyNote } from '@/components/common/StickyNote';
import { TurnstileField, isTurnstileClientEnabled } from '@/components/security/TurnstileField';
import { 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Radio, 
  Mail, 
  Linkedin, 
  Github, 
  Instagram, 
  Phone
} from 'lucide-react';
import { TikTokIcon } from '@/components/icons/TikTokIcon';
import { cn } from '@/lib/utils';

export const ContactSection: React.FC = () => {
  const { language } = useLanguage();
  const profile = DOSSIER_DATA.profile;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [urgency, setUrgency] = useState<'ROUTINE' | 'PRIORITY' | 'URGENT'>('ROUTINE');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const turnstileEnabled = isTurnstileClientEnabled();

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const honey = (form.elements.namedItem('_honey') as HTMLInputElement)?.value;

    if (honey) {
      // Fake success for bots
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSuccess(true);
        form.reset();
      }, 800);
      return;
    }

    if (!email.includes('@')) {
      setErrorMessage(language === 'id' ? 'Format email tidak valid' : 'Invalid email address');
      return;
    }

    if (turnstileEnabled && !turnstileToken) {
      setErrorMessage(
        language === 'id'
          ? 'Selesaikan verifikasi keamanan terlebih dahulu.'
          : 'Complete the security check first.'
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setIsSuccess(false);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          urgency,
          message,
          turnstileToken: turnstileToken || undefined,
        }),
      });

      if (!res.ok) {
        let serverError = '';
        try {
          const data = (await res.json()) as { error?: string };
          if (typeof data?.error === 'string') serverError = data.error;
        } catch {
          // Use generic fallback message below.
        }
        throw new Error(serverError || 'Transmission dispatch failed');
      }

      setIsSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (err: unknown) {
      const detail = err instanceof Error && err.message && err.message !== 'Transmission dispatch failed'
        ? err.message
        : '';
      const isSecurityError = /verifikasi keamanan/i.test(detail);
      setErrorMessage(
        isSecurityError
          ? language === 'id'
            ? 'Verifikasi keamanan gagal. Selesaikan pemeriksaan lalu coba lagi.'
            : 'Security verification failed. Complete the check and try again.'
          : detail || (
              language === 'id'
                ? 'Gagal mengirim transmisi. Silakan hubungi langsung via WhatsApp atau Email.'
                : 'Transmission failed. Please reach out directly via WhatsApp or Email.'
            )
      );
    } finally {
      setIsSubmitting(false);
      if (turnstileEnabled) {
        setTurnstileToken('');
        setTurnstileResetKey((k) => k + 1);
      }
    }
  };

  return (
    <div className="space-y-8 text-stone-900 font-sans">
      {/* Header Document Sheet Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-stone-800/20">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-amber-900 font-black uppercase tracking-wider mb-1">
            <span className="w-2.5 h-2.5 bg-red-700 rounded-xs inline-block animate-pulse" />
            <span>RECORD // SEC-06</span>
            <span>·</span>
            <span>COMMUNICATION DISPATCH WIRE</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-900 font-mono uppercase">
            {language === 'id' ? 'FORMULIR DISPOSISI PESAN' : 'TRANSMISSION DISPATCH WIRE'}
          </h2>
          <p className="text-xs sm:text-sm font-mono text-stone-600 mt-0.5">
            {language === 'id'
              ? 'Kirimkan pesan langsung ke stasiun kerja Nara Andra Tyaga via saluran terenkripsi'
              : 'Direct transmission dispatch to Nara Andra Tyaga station terminal via secure wire'}
          </p>
        </div>

        {/* Top Right Stamp */}
        <div className="flex items-center gap-3">
          <StampBadge text="ENCRYPTED" subtext="TLS 1.3 // LIVE" variant="red" size="sm" rotation={-4} />
        </div>
      </div>

      {/* Main Grid: Form & Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Telegram Style Transmission Form (lg:col-span-7) */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="p-5 sm:p-6 rounded-xs bg-white border-2 border-stone-800/20 shadow-[0_6px_20px_rgba(0,0,0,0.06)] font-mono text-xs space-y-4"
          >
            {/* Honeypot field for bot protection */}
            <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

            <div className="border-b border-stone-200 pb-2 mb-2 flex items-center justify-between">
              <span className="font-black uppercase text-stone-800">
                [DISPATCH SHEET NO: NT-TX-2026]
              </span>
              <span className="text-[10px] text-emerald-800 font-bold">
                WIRE: ONLINE
              </span>
            </div>

            {/* Name Input */}
            <div className="space-y-1">
              <label className="block font-bold uppercase text-stone-700 tracking-wider">
                {language === 'id' ? 'Nama Pengirim / Entitas:' : 'Sender Name / Agency:'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={language === 'id' ? 'Contoh: Arya Pratama / HR Lead' : 'e.g. John Doe / Tech Lead'}
                className="w-full px-3 py-2 rounded-xs bg-stone-50 border border-stone-300 focus:border-stone-800 focus:bg-white text-stone-900 outline-none transition-colors"
              />
            </div>

            {/* Email Input */}
            <div className="space-y-1">
              <label className="block font-bold uppercase text-stone-700 tracking-wider">
                {language === 'id' ? 'Frekuensi Balasan / Email:' : 'Return Frequency / Email:'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operative@agency.com"
                className="w-full px-3 py-2 rounded-xs bg-stone-50 border border-stone-300 focus:border-stone-800 focus:bg-white text-stone-900 outline-none transition-colors"
              />
            </div>

            {/* Urgency Selector */}
            <div className="space-y-1">
              <label className="block font-bold uppercase text-stone-700 tracking-wider">
                {language === 'id' ? 'Tingkat Prioritas Pesan:' : 'Dispatch Urgency Level:'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['ROUTINE', 'PRIORITY', 'URGENT'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setUrgency(lvl)}
                    className={cn(
                      "py-1.5 px-2 text-center rounded-xs border font-black uppercase text-[10px] transition-all",
                      urgency === lvl
                        ? lvl === 'URGENT'
                          ? "bg-red-800 text-white border-red-900"
                          : "bg-stone-900 text-white border-stone-950"
                        : "bg-stone-100 text-stone-700 border-stone-300 hover:bg-stone-200"
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Message Input */}
            <div className="space-y-1">
              <label className="block font-bold uppercase text-stone-700 tracking-wider">
                {language === 'id' ? 'Isi Transmisi / Pesan:' : 'Dispatch Brief / Payload:'}
              </label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  language === 'id'
                    ? 'Tuliskan deskripsi tawaran proyek, undangan kolaborasi, atau pesan Anda...'
                    : 'Detail project briefing, collaboration inquiries, or message payload...'
                }
                className="w-full p-3 rounded-xs bg-stone-50 border border-stone-300 focus:border-stone-800 focus:bg-white text-stone-900 outline-none transition-colors resize-y leading-relaxed font-sans text-xs"
              />
            </div>

            {/* Error Message Notice */}
            {errorMessage && (
              <div className="p-2.5 rounded-xs bg-red-100 border border-red-300 text-red-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success Feedback */}
            {isSuccess && (
              <div className="p-3 rounded-xs bg-emerald-100 border border-emerald-400 text-emerald-950 flex items-center gap-2 font-bold animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {language === 'id'
                    ? 'Transmisi terkirim! Pesan telah diarsipkan ke terminal operator.'
                    : 'Dispatch confirmed! Payload successfully routed to operator terminal.'}
                </span>
              </div>
            )}

            <TurnstileField onToken={handleTurnstileToken} resetKey={turnstileResetKey} />

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || (turnstileEnabled && !turnstileToken)}
              className="w-full py-2.5 px-4 rounded-xs bg-stone-900 hover:bg-stone-800 text-stone-100 font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>TRANSMITTING...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{language === 'id' ? 'Kirimkan Disposisi' : 'Transmit Dispatch Wire'}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Direct Channels & Sticky Memo (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Direct Tactical Channels */}
          <div className="p-5 rounded-xs bg-white/80 border-2 border-stone-800/15 shadow-xs font-mono text-xs space-y-3">
            <h3 className="font-black uppercase tracking-wider text-stone-900 border-b border-stone-200 pb-2 flex items-center gap-2">
              <Radio className="w-4 h-4 text-red-700" />
              {language === 'id' ? 'SALURAN LANGSUNG (DIRECT)' : 'DIRECT INTEL CHANNELS'}
            </h3>

            <div className="space-y-2">
              <a
                href={`https://wa.me/${profile.contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xs bg-emerald-50/70 border border-emerald-300 text-emerald-950 hover:bg-emerald-100 transition-colors"
              >
                <div className="flex items-center gap-2 font-bold">
                  <Phone className="w-4 h-4 text-emerald-700" />
                  <span>WhatsApp Operator</span>
                </div>
                <span className="text-[10px] font-bold underline">Koneksi Cepat →</span>
              </a>

              <a
                href={`mailto:${profile.contact.email}`}
                className="flex items-center justify-between p-2.5 rounded-xs bg-stone-100 border border-stone-300 text-stone-900 hover:bg-stone-200 transition-colors"
              >
                <div className="flex items-center gap-2 font-bold">
                  <Mail className="w-4 h-4 text-stone-700" />
                  <span>{profile.contact.email}</span>
                </div>
                <span className="text-[10px] font-bold underline">Email →</span>
              </a>

              <a
                href={profile.contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xs bg-blue-50/70 border border-blue-300 text-blue-950 hover:bg-blue-100 transition-colors"
              >
                <div className="flex items-center gap-2 font-bold">
                  <Linkedin className="w-4 h-4 text-blue-700" />
                  <span>LinkedIn Profile</span>
                </div>
                <span className="text-[10px] font-bold underline">Terhubung →</span>
              </a>

              <a
                href={profile.contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xs bg-stone-100 border border-stone-300 text-stone-900 hover:bg-stone-200 transition-colors"
              >
                <div className="flex items-center gap-2 font-bold">
                  <Github className="w-4 h-4 text-stone-800" />
                  <span>GitHub Repository</span>
                </div>
                <span className="text-[10px] font-bold underline">Inspect →</span>
              </a>
            </div>
          </div>

          {/* Sticky Note Memo */}
          <StickyNote color="peach" rotation={-1.5} title="AVAILABILITY STATUS">
            {language === 'id'
              ? 'Terbuka untuk kolaborasi proyek web freelance, peluang magang industri, dan eksplorasi riset teknologi baru.'
              : 'Cleared for high-impact web freelance projects, industrial internships, and new tech research explorations.'}
          </StickyNote>
        </div>
      </div>
    </div>
  );
};
