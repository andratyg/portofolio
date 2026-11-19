"use client";

import React from 'react';
import { ThemeContactVariantProps } from '@/types/theme-layout';
import { Send, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const ScrollPacketContact: React.FC<ThemeContactVariantProps> = ({
  profile,
  language,
  isSubmitting,
  isSuccess,
  onSubmit,
}) => {
  return (
    <div className="w-full font-serif text-amber-100">
      <div className="rounded-2xl bg-gradient-to-b from-[#2d0909]/95 to-[#190404]/95 border-2 border-yellow-500/40 shadow-2xl overflow-hidden p-6 sm:p-10 relative">
        {/* Fortune character seal watermark */}
        <div className="absolute top-3 right-4 text-yellow-500/10 text-6xl pointer-events-none select-none font-serif">
          福
        </div>

        {/* Hongbao transmission header */}
        <div className="pb-6 border-b border-yellow-500/20 flex items-center justify-between text-xs text-yellow-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
            <span className="font-bold">
              {language === 'id' ? '吉祥红函 // FORMULIR DISPOSISI ANGPAO' : '吉祥红函 // RED PACKET TRANSMISSION'}
            </span>
          </div>
          <span className="text-[11px] text-yellow-400 font-bold bg-red-950 px-2.5 py-0.5 rounded-md border border-yellow-500/30">
            恭喜发财
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} className="pt-6 space-y-5">
          <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-yellow-300">
                {language === 'id' ? 'Nama Pengirim / 拜帖尊姓 :' : 'Sender Name / 拜帖尊姓 :'}
              </label>
              <Input
                required
                name="name"
                placeholder={language === 'id' ? 'Nama Anda' : 'Your Name'}
                className="rounded-xl border border-yellow-500/30 bg-[#210606] text-amber-100 h-12 text-sm focus:border-yellow-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-yellow-300">
                {language === 'id' ? 'Alamat Kontak / 传信通宝 (Email) :' : 'Email Address / 传信通宝 :'}
              </label>
              <Input
                required
                type="email"
                name="email"
                placeholder="fortune@imperial.cn"
                className="rounded-xl border border-yellow-500/30 bg-[#210606] text-amber-100 h-12 text-sm focus:border-yellow-400"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-yellow-300">
              {language === 'id' ? 'Pesan / 贺辞正文 :' : 'Message / 贺辞正文 :'}
            </label>
            <Textarea
              required
              rows={5}
              name="message"
              placeholder={language === 'id' ? 'Tuliskan pesan atau penawaran kerja sama...' : 'Inscribe your auspicious message...'}
              className="rounded-xl border border-yellow-500/30 bg-[#210606] text-amber-100 text-sm focus:border-yellow-400 resize-none"
            />
          </div>

          <div className="pt-3 border-t border-yellow-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-amber-300/70">
              {language === 'id' ? `Diserahkan langsung kepada ${profile.name}` : `Presented to ${profile.name} · Direct Dispatch`}
            </span>

            <Button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className="w-full sm:w-auto px-8 h-12 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700 text-yellow-200 font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-700/30 border border-yellow-500/40 gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{language === 'id' ? 'Mengirim Berkas...' : 'Transmitting...'}</span>
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{language === 'id' ? 'Surat Terkirim' : 'Delivered'}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{language === 'id' ? '呈递红函 · Kirim Pesan' : '呈递红函 · Send Red Packet'}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
