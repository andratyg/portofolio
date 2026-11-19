"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Send, Loader2, CheckCircle2, MailOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const JournalPostDeskContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  return (
    <div className="w-full font-serif text-[#3b2b1b] dark:text-[#cdd6f4]">
      <div className="rounded-2xl bg-[#fffcf7] dark:bg-[#1e1e2e] border-2 border-dashed border-amber-900/30 dark:border-amber-200/25 shadow-lg overflow-hidden p-6 sm:p-10 relative">
        {/* Washi tape on top */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-24 h-4 bg-amber-200/70 dark:bg-amber-900/40 rounded-xs rotate-1 pointer-events-none border border-amber-400/30" />

        {/* Vintage Postmark Header */}
        <div className="pt-2 pb-6 border-b border-amber-900/15 dark:border-amber-200/15 flex items-center justify-between text-xs italic text-amber-900/80 dark:text-amber-200/80">
          <div className="flex items-center gap-2">
            <MailOpen className="w-4 h-4 text-amber-800 dark:text-amber-300" />
            <span className="font-bold">
              {language === 'id' ? 'Meja Korespondensi Pengrajin' : 'Artisan Correspondence Desk'}
            </span>
          </div>
          <span className="font-mono text-[11px] bg-amber-100 dark:bg-amber-950 px-2.5 py-0.5 rounded-sm">
            {language === 'id' ? 'BEBAS BEA POS' : 'POSTAGE PAID'}
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} className="pt-6 space-y-5">
          <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-amber-900 dark:text-amber-200 italic">
                {language === 'id' ? 'Nama Pengirim :' : 'Sender Name :'}
              </label>
              <Input
                required
                name="name"
                placeholder={language === 'id' ? 'Nama Anda' : 'Your Name'}
                className="rounded-xl border border-amber-900/25 dark:border-amber-200/20 bg-[#fff9ee] dark:bg-[#181825] h-12 text-sm font-serif"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-amber-900 dark:text-amber-200 italic">
                {language === 'id' ? 'Alamat Surat (Email) :' : 'Email Address :'}
              </label>
              <Input
                required
                type="email"
                name="email"
                placeholder={language === 'id' ? 'email.anda@surat.id' : 'your.email@post.mail'}
                className="rounded-xl border border-amber-900/25 dark:border-amber-200/20 bg-[#fff9ee] dark:bg-[#181825] h-12 text-sm font-serif"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-amber-900 dark:text-amber-200 italic">
              {language === 'id' ? 'Pesan Tertulis :' : 'Written Letter :'}
            </label>
            <Textarea
              required
              rows={5}
              name="message"
              placeholder={language === 'id' ? 'Tuliskan pesan Anda dengan tinta hangat...' : 'Write your warm message here...'}
              className="rounded-xl border border-amber-900/25 dark:border-amber-200/20 bg-[#fff9ee] dark:bg-[#181825] text-sm font-serif resize-none"
            />
          </div>

          <div className="pt-3 border-t border-amber-900/15 dark:border-amber-200/15 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs italic text-amber-800/70 dark:text-amber-300/70">
              {language === 'id' ? `Disegel & dikirimkan dengan hormat kepada ${profile.name}` : `Carefully stamped & delivered to ${profile.name}`}
            </span>

            <Button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className="w-full sm:w-auto px-8 h-12 rounded-xl bg-amber-800 hover:bg-amber-900 text-[#fffcf7] font-bold text-xs uppercase tracking-wider shadow-md gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{language === 'id' ? 'Menyegel Surat...' : 'Sealing Letter...'}</span>
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{language === 'id' ? 'Surat Telah Terkirim' : 'Letter Dispatched'}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{language === 'id' ? 'Bubuhkan Segel & Kirim' : 'Apply Wax Seal & Post'}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
