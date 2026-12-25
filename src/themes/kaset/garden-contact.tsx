"use client";

import React, { useCallback, useState } from 'react';
import { ArrowUpRight, Check, Loader2, Send } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { contactChannels } from '@/components/sections/Contact';
import { TurnstileField, isTurnstileClientEnabled } from '@/components/security/TurnstileField';
import { sendMessage } from '@/lib/send-message';
import { cn } from '@/lib/utils';
import { GardenHeading } from './sections';

type Status = 'idle' | 'sending' | 'sent' | 'error';

/**
 * Contact area with the existing message handling and direct contact channels.
 */
export function GardenContact({ embedded = false }: { embedded?: boolean }) {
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

  const Wrapper = embedded ? 'div' : 'section';
  const wrapperProps = embedded
    ? { className: 'relative z-10 bg-transparent py-2' }
    : { id: 'contact', className: 'relative z-10 min-h-[92svh] scroll-mt-20 bg-transparent py-24 sm:py-32' };

  return (
    <Wrapper {...wrapperProps}>
      <div className={cn('mx-auto grid max-w-6xl lg:grid-cols-12', embedded ? 'gap-6 lg:gap-8' : 'gap-14 px-4 sm:px-6')}>
        <div className="min-w-0 border-l-[5px] border-pop bg-brand-deep/95 p-6 text-white shadow-ink-lg sm:p-8 lg:col-span-5">
          {embedded ? (
            <div>
              <h3 className="font-display text-2xl font-extrabold tracking-tight text-white">
                {t('Kontak', 'Contact')}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-soft">
                {t(
                  'Ada proyek atau lowongan magang? Kirim pesan, saya balas lewat email.',
                  'A project or an internship opening? Send a message and I will reply by email.',
                )}
              </p>
            </div>
          ) : (
            <GardenHeading
              title={t('Kontak', 'Contact')}
              sub={t(
                'Ada proyek atau lowongan magang? Kirim pesan, saya balas lewat email.',
                'A project or an internship opening? Send a message and I will reply by email.',
              )}
            />
          )}

          {channels.length > 0 && (
            <div className="mt-10">
              <p className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-brand-soft">
                {t('Atau langsung', 'Or directly')}
              </p>
              <ul className="mt-3 border-t-2 border-brand-soft/30">
                {channels.map((c) => (
                  <li key={c.label} className="border-b-2 border-brand-soft/30">
                    <a
                      href={c.href}
                      target={c.href.startsWith('mailto:') ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      className="group flex min-h-[56px] items-center gap-4 py-2 text-white"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-pop text-ink">
                        <c.icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-brand-soft">{c.label}</span>
                        <span className="block break-all text-sm font-semibold group-hover:underline sm:text-base">{c.value}</span>
                      </span>
                      <ArrowUpRight className="h-5 w-5 shrink-0 text-brand-soft" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="min-w-0 lg:col-span-7">
          <form onSubmit={onSubmit} className="ink-box relative bg-sheet text-ink">
            <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            {/* Top of the card, torn along the dashes */}
            <div className="flex items-center justify-between gap-4 border-b-2 border-line px-6 py-4 sm:px-8">
              <p className="font-display text-sm font-extrabold uppercase tracking-[0.14em]">{t('Kirim pesan', 'Send a message')}</p>
            </div>

            <div className="grid gap-6 px-6 py-6 sm:px-8 sm:py-8">
              <div className="grid gap-6 sm:grid-cols-2">
                <label className="block text-sm font-bold text-ink-muted">
                  {t('Nama', 'Name')}
                  <input name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder={t('Nama kamu', 'Your name')} className={field} />
                </label>
                <label className="block text-sm font-bold text-ink-muted">
                  {t('Email', 'Email')}
                  <input name="email" type="email" required maxLength={150} autoComplete="email" placeholder="nama@email.com" className={field} />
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
                  className={cn(
                    'ink-press inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-ink bg-pop px-6 font-display font-extrabold text-ink disabled:opacity-70',
                    status === 'sending' ? 'disabled:cursor-wait' : 'disabled:cursor-not-allowed'
                  )}
                >
                  {status === 'sending' ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-5 w-5" aria-hidden="true" />}
                  {t('Kirim pesan', 'Send message')}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Wrapper>
  );
}
