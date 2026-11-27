"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Loader2, CheckCircle2, ArrowRight, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const SwissTelegramContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  return (
    <div className="w-full font-sans text-[#0f1f38]">
      <div className="rounded-3xl border border-[#bfdbfe] bg-white shadow-[0_20px_50px_-14px_rgba(15,91,168,0.14)] overflow-hidden">
        {/* Coastal Correspondence Header */}
        <div className="px-6 py-4 border-b border-[#e0f0fe] flex flex-wrap items-center justify-between text-xs bg-[#f8fbff] gap-2">
          <span className="font-bold tracking-wider uppercase text-[#0f5ba8] flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#d13252]" />
            <span>{language === 'id' ? 'Kirim Pesan Langsung' : 'Direct Message Form'}</span>
          </span>
          <span className="text-[#3d5678] font-medium">
            {language === 'id' ? `Kepada: ${profile.name}` : `To: ${profile.name}`}
          </span>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <form onSubmit={onSubmit} className="space-y-5">
            <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#3d5678]">
                  {language === 'id' ? 'Nama Lengkap / Organisasi' : 'Full Name / Organization'}
                </label>
                <Input
                  required
                  name="name"
                  placeholder={language === 'id' ? 'Nama Lengkap Anda' : 'Your Full Name'}
                  className="rounded-xl border border-[#bfdbfe] focus:border-[#0f5ba8] bg-[#f8fbff] text-[#0f1f38] text-sm h-12"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#3d5678]">
                  {language === 'id' ? 'Alamat Email' : 'Email Address'}
                </label>
                <Input
                  required
                  type="email"
                  name="email"
                  placeholder="email@domain.com"
                  className="rounded-xl border border-[#bfdbfe] focus:border-[#0f5ba8] bg-[#f8fbff] text-[#0f1f38] text-sm h-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#3d5678]">
                {language === 'id' ? 'Pesan / Rencana Kolaborasi' : 'Project Details / Message'}
              </label>
              <Textarea
                required
                rows={5}
                name="message"
                placeholder={
                  language === 'id'
                    ? 'Tuliskan pesan atau kebutuhan proyek Anda di sini...'
                    : 'Share your message or project inquiry...'
                }
                className="rounded-xl border border-[#bfdbfe] focus:border-[#0f5ba8] bg-[#f8fbff] text-[#0f1f38] text-sm resize-none"
              />
            </div>

            <div className="pt-4 border-t border-[#e0f0fe] flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-[#3d5678] font-medium">
                {language === 'id'
                  ? 'Terkirim aman langsung ke kotak masuk pribadi.'
                  : 'Delivered securely straight to my inbox.'}
              </span>

              <Button
                type="submit"
                disabled={isSubmitting || isSuccess}
                className="w-full sm:w-auto min-h-[46px] px-7 rounded-full bg-[#d13252] hover:bg-[#c82848] text-white font-bold text-xs uppercase tracking-wider gap-2 shadow-[0_10px_24px_rgba(209,50,82,0.3)] cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{language === 'id' ? 'Mengirim...' : 'Sending...'}</span>
                  </>
                ) : isSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{language === 'id' ? 'Pesan Terkirim' : 'Message Sent'}</span>
                  </>
                ) : (
                  <>
                    <span>{language === 'id' ? 'Kirim Pesan' : 'Send Inquiry'}</span>
                    <ArrowRight className="w-4 h-4" />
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
