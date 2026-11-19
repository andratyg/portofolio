"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Send, Loader2, CheckCircle2, ArrowRight } from 'lucide-react';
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
    <div className="w-full font-sans text-foreground">
      <div className="border-2 border-foreground bg-card shadow-xs overflow-hidden">
        {/* Archival Telegram Header */}
        <div className="px-6 py-4 border-b-2 border-foreground flex flex-wrap items-center justify-between font-mono text-xs uppercase bg-muted/40 gap-2">
          <span className="font-bold tracking-widest">
            {language === 'id' ? 'SALURAN KORESPONDENSI RESMI' : 'OFFICIAL CORRESPONDENCE DESK'}
          </span>
          <span className="text-muted-foreground text-[11px]">
            {language === 'id' ? `DITUJUKAN KEPADA: ${profile.name}` : `DIRECTED TO: ${profile.name}`}
          </span>
        </div>

        {/* Telegram Form Body */}
        <div className="p-6 sm:p-10 space-y-8">
          <form onSubmit={onSubmit} className="space-y-6">
            <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">
                  {language === 'id' ? '01. IDENTITAS PENGIRIM' : '01. SENDER IDENTITY'}
                </label>
                <Input
                  required
                  name="name"
                  placeholder={language === 'id' ? 'Nama Lengkap / Organisasi' : 'Full Name / Organization'}
                  className="rounded-none border border-foreground/30 focus:border-foreground bg-background text-sm font-sans h-12"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">
                  {language === 'id' ? '02. KONTAK EMAIL PENGIRIM' : '02. SENDER CONTACT'}
                </label>
                <Input
                  required
                  type="email"
                  name="email"
                  placeholder="email@domain.com"
                  className="rounded-none border border-foreground/30 focus:border-foreground bg-background text-sm font-sans h-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">
                {language === 'id' ? '03. ISI PESAN / KORESPONDENSI' : '03. TELEGRAM STATEMENT'}
              </label>
              <Textarea
                required
                rows={5}
                name="message"
                placeholder={language === 'id' ? 'Tuliskan pesan atau kebutuhan proyek Anda di sini...' : 'Compose direct correspondence...'}
                className="rounded-none border border-foreground/30 focus:border-foreground bg-background text-sm font-sans resize-none"
              />
            </div>

            <div className="pt-4 border-t border-foreground/20 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="font-mono text-xs text-muted-foreground">
                {language === 'id' ? 'Enkripsi TLS · Terkirim langsung ke kotak masuk pribadi' : 'TLS Encrypted · Direct delivery to primary inbox'}
              </span>

              <Button
                type="submit"
                disabled={isSubmitting || isSuccess}
                className="w-full sm:w-auto px-8 h-12 rounded-none bg-foreground text-background hover:bg-foreground/90 font-mono font-bold text-xs uppercase tracking-widest gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{language === 'id' ? 'MENGIRIMKAN...' : 'TRANSMITTING...'}</span>
                  </>
                ) : isSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{language === 'id' ? 'PESAN TERKIRIM' : 'DELIVERED'}</span>
                  </>
                ) : (
                  <>
                    <span>{language === 'id' ? 'KIRIM PESAN KERJASAMA' : 'TRANSMIT INQUIRY'}</span>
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
