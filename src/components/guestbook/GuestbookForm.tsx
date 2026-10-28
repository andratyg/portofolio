"use client";

import React, { useState } from 'react';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useTheme, THEME_CONFIGS } from '@/components/providers/ThemeContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useToast } from '@/hooks/use-toast';
import { Send, User, MessageSquare, Loader2, Sparkles, Check } from 'lucide-react';
import { GuestbookEntry } from '@/lib/types';

interface GuestbookFormProps {
  onEntryAdded: (entry: GuestbookEntry) => void;
}

export function GuestbookForm({ onEntryAdded }: GuestbookFormProps) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [honey, setHoney] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { language } = useLanguage();
  const { theme } = useTheme();
  const { play } = useAudioFX();
  const { toast } = useToast();

  const themeConfig = THEME_CONFIGS[theme];
  const activeThemeName = themeConfig?.name[language] || themeConfig?.name.en || theme;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      toast({
        variant: 'destructive',
        title: language === 'id' ? 'Formulir Belum Lengkap' : 'Incomplete Form',
        description: language === 'id' ? 'Nama dan pesan tidak boleh kosong.' : 'Name and message cannot be empty.',
      });
      return;
    }

    setIsSubmitting(true);
    play('click');

    try {
      const res = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          message: message.trim(),
          senderTheme: activeThemeName,
          _honey: honey,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit');
      }

      play('success');
      setIsSubmitted(true);
      if (data.entry) {
        onEntryAdded(data.entry);
      }

      toast({
        title: language === 'id' ? 'Pesan Terkirim!' : 'Message Sent!',
        description: language === 'id' ? 'Terima kasih telah meninggalkan jejak di buku tamu.' : 'Thank you for leaving a note in the guestbook.',
      });

      setName('');
      setMessage('');
      setTimeout(() => setIsSubmitted(false), 3000);
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: language === 'id' ? 'Gagal Mengirim' : 'Submission Failed',
        description: err.message || (language === 'id' ? 'Terjadi kesalahan sistem.' : 'A system error occurred.'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-card/80 backdrop-blur-xl border border-border/80 shadow-2xl relative overflow-hidden">
      {/* Decorative gradient top bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary/60" />

      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shrink-0">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-foreground">
              {language === 'id' ? 'Tinggalkan Jejak Anda' : 'Leave Your Note'}
            </h3>
            <p className="text-xs text-muted-foreground">
              {language === 'id' ? 'Tulis pesan, kesan, atau sekadar menyapa' : 'Write a note, feedback, or just say hi'}
            </p>
          </div>
        </div>

        {/* Sender Theme Badge */}
        <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60 border border-border/60 text-[10px] font-mono font-bold text-muted-foreground">
          <Sparkles className="h-3 w-3 text-primary" />
          <span>{activeThemeName}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Anti-spam honeypot */}
        <input
          type="text"
          value={honey}
          onChange={(e) => setHoney(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
        />

        {/* Name input */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1 flex items-center gap-1.5">
            <User className="h-3 w-3" />
            <span>{language === 'id' ? 'Nama / Panggilan' : 'Name / Handle'}</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            required
            placeholder={language === 'id' ? 'Contoh: Alex, Sarah, Recruiter Tech...' : 'e.g. Alex, Sarah, Tech Recruiter...'}
            className="w-full h-11 px-4 rounded-xl bg-muted/30 border border-border/70 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>

        {/* Message input */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <MessageSquare className="h-3 w-3" />
              <span>{language === 'id' ? 'Pesan Singkat' : 'Short Note'}</span>
            </label>
            <span className={`text-[10px] font-mono font-semibold ${message.length > 250 ? 'text-amber-500' : 'text-muted-foreground'}`}>
              {message.length} / 280
            </span>
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={280}
            required
            rows={3}
            placeholder={language === 'id' ? 'Keren banget portofolionya! Desainnya rapi dan unik...' : 'Awesome portfolio! The design and interactions are super slick...'}
            className="w-full p-3.5 rounded-xl bg-muted/30 border border-border/70 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
          />
        </div>

        {/* Submit button */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-[11px] text-muted-foreground/80">
            {language === 'id' ? 'Pesan akan langsung tampil di linimasa publik.' : 'Your note will be displayed publicly in the timeline.'}
          </p>
          <button
            type="submit"
            disabled={isSubmitting || !name.trim() || !message.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>{language === 'id' ? 'Mengirim...' : 'Sending...'}</span>
              </>
            ) : isSubmitted ? (
              <>
                <Check className="h-3.5 w-3.5 text-green-300" />
                <span>{language === 'id' ? 'Terkirim!' : 'Sent!'}</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>{language === 'id' ? 'Kirim Pesan' : 'Post Note'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
