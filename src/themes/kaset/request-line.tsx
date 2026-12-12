"use client";

import React, { useState } from 'react';
import { ArrowUpRight, Check, Loader2, Send } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { contactChannels } from '@/components/sections/Contact';
import { sendMessage } from '@/lib/send-message';
import { cn } from '@/lib/utils';
import { ShopHeading } from './sections';

type Status = 'idle' | 'sending' | 'sent' | 'error';

/**
 * Contact for the record shop: a request card that goes into the message box,
 * and the direct lines beside it. Same Firestore collection as the other themes.
 */
export function RequestLine() {
  const t = useT();
  const { play: sfx } = useAudioFX();
  const { profile } = useProjectStore();
  const [status, setStatus] = useState<Status>('idle');
  const channels = contactChannels(profile);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus('sending');

    // Honeypot: bots fill the hidden field, people never see it.
    if (data.get('_honey')) {
      setStatus('sent');
      form.reset();
      return;
    }

    try {
      await sendMessage({
        name: String(data.get('name') ?? '').trim(),
        email: String(data.get('email') ?? '').trim(),
        message: String(data.get('message') ?? '').trim(),
      });
      sfx('success');
      setStatus('sent');
      form.reset();
    } catch {
      // What was typed stays in the card, so a retry is one press.
      setStatus('error');
    }
  };

  const field =
    'mt-1 block w-full border-0 border-b-2 border-ink bg-transparent px-0 py-2 text-lg text-ink placeholder:text-ink-muted focus:border-b-[3px]';

  return (
    <section id="contact" className="scroll-mt-20 bg-brand py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <ShopHeading
            note={t('jalur permintaan', 'the request line')}
            title={t('Kirim kartu permintaan', 'Send a request card')}
            sub={t(
              'Ada proyek atau lowongan magang? Tulis di kartunya, pesannya masuk ke kotak pesan saya dan saya balas lewat email.',
              'A project or an internship opening? Write it on the card. It lands in my inbox and I reply by email.',
            )}
          />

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
                        <span className="block truncate font-semibold group-hover:underline">{c.value}</span>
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
          <form onSubmit={onSubmit} className="ink-box relative bg-sheet text-ink sm:rotate-[0.6deg]">
            <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            {/* Top of the card, torn along the dashes */}
            <div className="flex items-center justify-between gap-4 border-b-2 border-dashed border-ink px-6 py-4 sm:px-8">
              <p className="font-display text-sm font-extrabold uppercase tracking-[0.14em]">{t('Kartu permintaan', 'Request card')}</p>
              <span aria-hidden="true" className="-rotate-6 rounded-sm border-2 border-ink bg-pop px-2 py-0.5 font-display text-sm font-extrabold">
                REQ
              </span>
            </div>

            <div className="grid gap-6 px-6 py-6 sm:px-8 sm:py-8">
              <div className="grid gap-6 sm:grid-cols-2">
                <label className="block text-sm font-bold text-ink-muted">
                  {t('Dari', 'From')}
                  <input name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder={t('Nama kamu', 'Your name')} className={field} />
                </label>
                <label className="block text-sm font-bold text-ink-muted">
                  {t('Balas ke email', 'Reply to')}
                  <input name="email" type="email" required maxLength={150} autoComplete="email" placeholder="nama@email.com" className={field} />
                </label>
              </div>
              <label className="block text-sm font-bold text-ink-muted">
                {t('Permintaannya', 'The request')}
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

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p aria-live="polite" className={cn('text-sm font-semibold', status === 'error' ? 'text-ink' : 'text-ink-muted')}>
                  {status === 'sending' && t('Kartunya sedang dikirim...', 'Sending the card...')}
                  {status === 'sent' && (
                    <span className="inline-flex items-center gap-1.5 text-ink">
                      <Check className="h-4 w-4" aria-hidden="true" />
                      {t('Terkirim. Saya balas lewat email.', 'Sent. I will reply by email.')}
                    </span>
                  )}
                  {status === 'error' && t('Belum terkirim. Isinya masih ada, coba kirim lagi.', 'Not sent. What you wrote is still here, try again.')}
                </p>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="ink-press inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-ink bg-pop px-6 font-display font-extrabold text-ink disabled:cursor-wait disabled:opacity-70"
                >
                  {status === 'sending' ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-5 w-5" aria-hidden="true" />}
                  {t('Kirim kartunya', 'Send the card')}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
