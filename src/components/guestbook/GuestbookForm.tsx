"use client";

import React, { useCallback, useState } from 'react';
import { Check, Loader2, Send } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useToast } from '@/hooks/use-toast';
import { GuestbookEntry } from '@/lib/types';
import { field, sheet } from '@/components/site/page';
import { inkButton, useT } from '@/components/site/ui';
import { TurnstileField, isTurnstileClientEnabled } from '@/components/security/TurnstileField';
import { cn } from '@/lib/utils';

interface GuestbookFormProps {
  onEntryAdded: (entry: GuestbookEntry) => void;
}

const MAX = 280;

export function GuestbookForm({ onEntryAdded }: GuestbookFormProps) {
  const t = useT();
  const { play } = useAudioFX();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [honey, setHoney] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const turnstileEnabled = isTurnstileClientEnabled();

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      toast({
        variant: 'destructive',
        title: t('Formulir belum lengkap', 'Form incomplete'),
        description: t('Nama dan pesan perlu diisi.', 'Please fill in your name and a note.'),
      });
      return;
    }

    if (turnstileEnabled && !turnstileToken) {
      toast({
        variant: 'destructive',
        title: t('Verifikasi diperlukan', 'Verification required'),
        description: t('Selesaikan verifikasi keamanan terlebih dahulu.', 'Complete the security check first.'),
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
          _honey: honey,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit');

      play('success');
      setIsSubmitted(true);
      if (data.entry) onEntryAdded(data.entry);
      toast({
        title: t('Catatan tertempel', 'Note posted'),
        description: t('Terima kasih sudah menulis di buku tamu.', 'Thanks for writing in the guestbook.'),
      });
      setName('');
      setMessage('');
      setTimeout(() => setIsSubmitted(false), 3000);
    } catch (err: unknown) {
      // What was typed stays in the form so trying again is one click.
      const detail = err instanceof Error ? err.message : '';
      const isSecurityError = /verifikasi keamanan/i.test(detail);
      toast({
        variant: 'destructive',
        title: t('Belum terkirim', 'Not sent'),
        description: isSecurityError
          ? t(
              'Verifikasi keamanan gagal. Selesaikan pemeriksaan lalu coba lagi.',
              'Security verification failed. Complete the check and try again.'
            )
          : detail || t('Coba lagi sebentar lagi.', 'Please try again in a moment.'),
      });
    } finally {
      setIsSubmitting(false);
      if (turnstileEnabled) {
        setTurnstileToken('');
        setTurnstileResetKey((k) => k + 1);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn(sheet, 'p-6 sm:p-8')}>
      <p className="font-hand text-2xl text-brand">{t('tulis catatanmu', 'write your note')}</p>

      {/* Bots fill this hidden field, people never see it. */}
      <input
        type="text"
        value={honey}
        onChange={(e) => setHoney(e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <label className="mt-4 block font-display text-sm font-extrabold">
        {t('Nama atau panggilan', 'Name or nickname')}
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={50}
          required
          autoComplete="name"
          className={cn(field, 'mt-1.5')}
        />
      </label>

      <label className="mt-4 block font-display text-sm font-extrabold">
        <span className="flex items-center justify-between">
          {t('Catatan', 'Note')}
          <span className={cn('font-code text-xs font-normal tabular-nums', message.length > 250 ? 'text-ink' : 'text-ink-muted')}>
            {message.length} / {MAX}
          </span>
        </span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={MAX}
          required
          rows={3}
          className={cn(field, 'mt-1.5 resize-none')}
        />
      </label>

      <TurnstileField onToken={handleTurnstileToken} resetKey={turnstileResetKey} className="mt-4" />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-muted">{t('Catatan langsung tampil untuk umum.', 'Notes show up publicly right away.')}</p>
        <button
          type="submit"
          disabled={isSubmitting || !name.trim() || !message.trim() || (turnstileEnabled && !turnstileToken)}
          className={cn(inkButton.base, inkButton.brand, 'disabled:pointer-events-none disabled:opacity-60')}
        >
          {isSubmitting ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : isSubmitted ? (
            <Check className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Send className="h-5 w-5" aria-hidden="true" />
          )}
          {isSubmitting ? t('Mengirim...', 'Sending...') : isSubmitted ? t('Tertempel', 'Posted') : t('Tempel', 'Post it')}
        </button>
      </div>
    </form>
  );
}
