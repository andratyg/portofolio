"use client";

import React, { useCallback, useState } from 'react';
import { Check, Loader2, Send } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { contactChannels } from '@/components/sections/Contact';
import { TurnstileField, isTurnstileClientEnabled } from '@/components/security/TurnstileField';
import { sendMessage } from '@/lib/send-message';
import { cn } from '@/lib/utils';
import { mainLabel, paperPanel } from './labels';

type Status = 'idle' | 'sending' | 'sent' | 'error';

/** A message form on paper, next to the direct ways to reach Nara. */
export function GardenContact() {
  const t = useT();
  const { play: sfx } = useAudioFX();
  const { profile } = useProjectStore();
  const [status, setStatus] = useState<Status>('idle');
  const [errorText, setErrorText] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const turnstileEnabled = isTurnstileClientEnabled();
  const channels = contactChannels(profile);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    // Honeypot: bots fill the hidden field, people never see it.
    if (data.get('_honey')) {
      setStatus('sent');
      setErrorText('');
      form.reset();
      return;
    }

    if (turnstileEnabled && !turnstileToken) {
      setErrorText(t('Selesaikan verifikasi keamanan terlebih dahulu.', 'Complete the security check first.'));
      setStatus('error');
      return;
    }

    setStatus('sending');
    setErrorText('');

    try {
      await sendMessage({
        name: String(data.get('name') ?? '').trim(),
        email: String(data.get('email') ?? '').trim(),
        message: String(data.get('message') ?? '').trim(),
        turnstileToken: turnstileToken || undefined,
      });
      sfx('success');
      setStatus('sent');
      form.reset();
    } catch (err: unknown) {
      // What was typed stays in the card, so a retry is one press.
      const isSecurityError = err instanceof Error && /verifikasi keamanan/i.test(err.message);
      setErrorText(
        isSecurityError
          ? t(
              'Verifikasi keamanan gagal. Selesaikan pemeriksaan lalu coba lagi.',
              'Security verification failed. Complete the check and try again.'
            )
          : ''
      );
      setStatus('error');
    } finally {
      if (turnstileEnabled) {
        setTurnstileToken('');
        setTurnstileResetKey((k) => k + 1);
      }
    }
  };

  const field =
    'mt-1 block w-full border-0 border-b-2 border-ink bg-transparent px-0 py-2 text-lg text-ink placeholder:text-ink-muted focus:border-b-[3px]';

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="min-w-0 lg:col-span-5">
        <h3 className="text-[clamp(1.6rem,3vw,2.25rem)] font-extrabold leading-[1.05] tracking-[-0.03em]">
          {t('Ada proyek atau lowongan magang?', 'Got a project or an internship?')}
        </h3>
        <p className="mt-3 leading-relaxed text-brand-soft">
          {t('Kirim pesan, saya balas lewat email.', 'Send a message and I will reply by email.')}
        </p>

        {channels.length > 0 && (
          <>
            <p className="mt-7 font-semibold">{t('Atau langsung lewat', 'Or reach me directly')}</p>
            <ul className={cn(paperPanel, 'mt-3 divide-y-2 divide-line')}>
              {channels.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    target={c.href.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className="group flex min-h-[56px] items-center gap-4 px-4 py-2 [@media(hover:hover)]:hover:bg-white active:bg-white"
                  >
                    <c.icon className="h-6 w-6 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-ink-muted">{c.label}</span>
                      <span className="block break-words font-semibold leading-snug group-hover:underline">
                        {c.value.split(/(?<=.@)/).map((part, i) => (
                          <React.Fragment key={i}>
                            {i > 0 && <wbr />}
                            {part}
                          </React.Fragment>
                        ))}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="min-w-0 lg:col-span-7">
        <form onSubmit={onSubmit} className={cn(paperPanel, 'relative p-5 sm:p-7')}>
          <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <div className="grid gap-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block text-sm font-bold text-ink-muted">
                {t('Nama', 'Name')}
                <input name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder={t('Nama kamu', 'Your name')} className={field} />
              </label>
              <label className="block text-sm font-bold text-ink-muted">
                {t('Email', 'Email')}
                <input name="email" type="email" required maxLength={150} autoComplete="email" placeholder={t('nama@email.com', 'name@email.com')} className={field} />
              </label>
            </div>
            <label className="block text-sm font-bold text-ink-muted">
              {t('Pesan', 'Message')}
              <textarea
                name="message"
                required
                minLength={5}
                maxLength={5000}
                rows={5}
                placeholder={t('Ceritakan proyek atau posisinya...', 'Tell me about the project or role...')}
                className={cn(field, 'resize-y leading-relaxed')}
              />
            </label>

            <TurnstileField onToken={handleTurnstileToken} resetKey={turnstileResetKey} />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <p aria-live="polite" className={cn('text-sm font-semibold', status === 'error' ? 'text-ink' : 'text-ink-muted')}>
                {status === 'sending' && t('Mengirim...', 'Sending...')}
                {status === 'sent' && (
                  <span className="inline-flex items-center gap-1.5 text-ink">
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {t('Terkirim. Saya balas lewat email.', 'Sent. I will reply by email.')}
                  </span>
                )}
                {status === 'error' && (errorText || t('Belum terkirim. Isinya masih ada, coba kirim lagi.', 'Not sent. What you wrote is still here, try again.'))}
              </p>
              <button
                type="submit"
                disabled={status === 'sending' || (turnstileEnabled && !turnstileToken)}
                className={cn(mainLabel, 'disabled:opacity-60', status === 'sending' ? 'disabled:cursor-wait' : 'disabled:cursor-not-allowed')}
              >
                {status === 'sending' ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-5 w-5" aria-hidden="true" />}
                {t('Kirim pesan', 'Send message')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
