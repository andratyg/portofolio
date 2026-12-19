"use client";

import React, { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, CheckCheck, Github, Instagram, Linkedin, Loader2, Mail, Send } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { TikTokIcon } from '@/components/icons/TikTokIcon';
import { Reveal, SectionHeading, inkButton, useT } from '@/components/site/ui';
import { TurnstileField, isTurnstileClientEnabled } from '@/components/security/TurnstileField';
import { cn } from '@/lib/utils';
import { resolveProfilePhoto } from '@/lib/seo';
import { sendMessage } from '@/lib/send-message';
import type { ProfileData } from '@/lib/types';

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

type Outgoing = { id: number; text: string; status: 'sending' | 'sent' | 'error'; errorText?: string };

const handle = (url?: string) => url?.replace(/\/+$/, '').split('/').pop() ?? '';

/** A message from Nara, on the left of the chat. */
const Incoming = ({ children, delay }: { children: React.ReactNode; delay: number }) => (
  <Reveal delay={delay} className="max-w-[85%] self-start">
    <p className="rounded-2xl rounded-bl-sm border-2 border-ink bg-white px-4 py-2.5">{children}</p>
  </Reveal>
);

export type ContactChannel = { label: string; value: string; href: string; icon: React.ComponentType<{ className?: string }> };

/** The ways to reach Nara that are filled in on the admin profile, in a fixed order. */
export function contactChannels(profile: ProfileData): ContactChannel[] {
  return [
    profile.whatsapp && {
      label: 'WhatsApp',
      value: `+${profile.whatsapp}`,
      href: `https://wa.me/${profile.whatsapp}`,
      icon: WhatsAppIcon,
    },
    profile.email && { label: 'Email', value: profile.email, href: `mailto:${profile.email}`, icon: Mail },
    profile.linkedin && { label: 'LinkedIn', value: 'Nara Andra Tyaga', href: profile.linkedin, icon: Linkedin },
    profile.github && { label: 'GitHub', value: `@${handle(profile.github)}`, href: profile.github, icon: Github },
    profile.instagram && { label: 'Instagram', value: `@${handle(profile.instagram)}`, href: profile.instagram, icon: Instagram },
    profile.tiktok && { label: 'TikTok', value: handle(profile.tiktok), href: profile.tiktok, icon: TikTokIcon },
  ].filter(Boolean) as ContactChannel[];
}

export const Contact = ({ headingAs = 'h2' }: { headingAs?: 'h1' | 'h2' } = {}) => {
  const t = useT();
  const reduce = useReducedMotion();
  const { profile } = useProjectStore();
  const [outbox, setOutbox] = useState<Outgoing[]>([]);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const nextId = useRef(0);
  const sending = outbox.some((m) => m.status === 'sending');
  const turnstileEnabled = isTurnstileClientEnabled();
  const photo = resolveProfilePhoto(profile.profilePictureUrl);

  const channels = contactChannels(profile);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const setStatus = (id: number, status: Outgoing['status'], errorText?: string) =>
    setOutbox((list) => list.map((m) => (m.id === id ? { ...m, status, errorText } : m)));

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = String(data.get('message') ?? '').trim();
    const id = nextId.current++;

    // Honeypot: bots fill the hidden field, people never see it.
    if (data.get('_honey')) {
      setOutbox((list) => [...list.filter((m) => m.status !== 'error'), { id, text, status: 'sent' }]);
      form.reset();
      return;
    }

    if (turnstileEnabled && !turnstileToken) {
      setOutbox((list) => [
        ...list.filter((m) => m.status !== 'error'),
        {
          id,
          text,
          status: 'error',
          errorText: t(
            'Selesaikan verifikasi keamanan terlebih dahulu.',
            'Complete the security check first.'
          ),
        },
      ]);
      return;
    }

    // A failed attempt is replaced by the retry.
    setOutbox((list) => [...list.filter((m) => m.status !== 'error'), { id, text, status: 'sending' }]);

    try {
      await sendMessage({
        name: String(data.get('name') ?? '').trim(),
        email: String(data.get('email') ?? '').trim(),
        message: text,
        turnstileToken: turnstileToken || undefined,
      });
      setStatus(id, 'sent');
      form.reset();
    } catch (err: unknown) {
      // The form keeps what was typed so a retry is one click.
      const isSecurityError = err instanceof Error && /verifikasi keamanan/i.test(err.message);
      setStatus(
        id,
        'error',
        isSecurityError
          ? t(
              'Verifikasi keamanan gagal. Selesaikan pemeriksaan lalu coba lagi.',
              'Security verification failed. Complete the check and try again.'
            )
          : undefined
      );
    } finally {
      if (turnstileEnabled) {
        setTurnstileToken('');
        setTurnstileResetKey((k) => k + 1);
      }
    }
  };

  const field =
    'mt-1.5 block w-full rounded-md border-2 border-ink bg-white px-4 py-3 text-base text-ink placeholder:text-ink-muted';

  return (
    <section id="contact" className="canvas-dots scroll-mt-20 border-t-2 border-ink bg-brand py-20 text-white sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <SectionHeading
            as={headingAs}
            number="05"
            label={t('Kontak', 'Contact')}
            title={t('Ada proyek atau lowongan magang?', 'Got a project or an internship?')}
            note={t('kabari saja, saya balas', 'drop a line, I reply')}
          />
          <p className="mt-6 max-w-md text-lg text-brand-soft">
            {t(
              'Tulis di jendela obrolan, pesannya masuk ke kotak pesan saya. Atau pakai aplikasi yang biasa kamu pakai:',
              'Write in the chat window and it lands in my inbox. Or use the app you already use:',
            )}
          </p>

          {channels.length > 0 && (
            <ul className="mt-8 space-y-3">
              {channels.map(({ label, value, href, icon: Icon }, i) => (
                <Reveal as="li" key={label} delay={i * 0.04}>
                  <a
                    href={href}
                    target={href.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className="ink-box ink-press flex min-h-[56px] items-center gap-4 bg-sheet px-4 py-3 text-ink"
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{label}</span>
                      <span className="block truncate font-display font-bold">{value}</span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </a>
                </Reveal>
              ))}
            </ul>
          )}
        </div>

        <Reveal className="min-w-0 lg:col-span-7">
          <div className="ink-box overflow-hidden bg-sheet text-ink">
            <div className="flex items-center gap-3 border-b-2 border-ink px-4 py-3">
              <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-ink bg-brand-soft">
                <Image src={photo} alt="" fill loading="lazy" sizes="44px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-lg font-extrabold leading-tight">Nara</span>
                <span className="block text-sm text-ink-muted">{t('Pesan langsung', 'Direct message')}</span>
              </span>
            </div>

            <div
              role="log"
              aria-live="polite"
              aria-label={t('Percakapan', 'Conversation')}
              className="flex flex-col gap-2.5 bg-brand-soft/40 px-4 py-5"
            >
              <Incoming delay={0.1}>{t('Halo! Ada proyek, lowongan, atau sekadar mau ngobrol?', 'Hi! Got a project, an opening, or just want to chat?')}</Incoming>
              <Incoming delay={0.35}>
                {t('Tulis di bawah. Saya balas ke email yang kamu isi.', 'Write below. I reply to the email you enter.')}
              </Incoming>

              <AnimatePresence initial={false}>
                {outbox.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={reduce ? false : { opacity: 0, y: 16, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                    className="flex flex-col items-end gap-2"
                  >
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm border-2 border-ink bg-brand px-4 py-2.5 text-white">
                      <p className="whitespace-pre-line break-words">{m.text}</p>
                      <p className="mt-1 flex items-center justify-end gap-1 text-xs text-brand-soft">
                        {m.status === 'sending' && (
                          <>
                            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                            {t('mengirim', 'sending')}
                          </>
                        )}
                        {m.status === 'sent' && (
                          <>
                            <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            {t('terkirim', 'sent')}
                          </>
                        )}
                        {m.status === 'error' && t('belum terkirim', 'not sent')}
                      </p>
                    </div>
                    {m.status !== 'sending' && (
                      <p
                        className={cn(
                          'self-center rounded-full border-2 border-ink px-3 py-1 text-center text-sm font-semibold',
                          m.status === 'sent' ? 'bg-pop' : 'bg-white',
                        )}
                      >
                        {m.status === 'sent' ? (
                          <span className="inline-flex items-center gap-1">
                            <Check className="h-4 w-4" aria-hidden="true" />
                            {t('Masuk ke kotak pesan Nara. Terima kasih!', "In Nara's inbox. Thank you!")}
                          </span>
                        ) : (
                          m.errorText ?? t('Gagal terkirim. Coba lagi, atau pakai WhatsApp.', 'Could not send. Try again, or use WhatsApp.')
                        )}
                      </p>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <form onSubmit={onSubmit} className="border-t-2 border-ink p-4 sm:p-6">
              <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block font-display text-sm font-extrabold">
                  {t('Nama', 'Name')}
                  <input name="name" required minLength={2} maxLength={100} autoComplete="name" className={field} />
                </label>
                <label className="block font-display text-sm font-extrabold">
                  Email
                  <input name="email" type="email" required maxLength={150} autoComplete="email" className={field} />
                </label>
              </div>
              <label className="mt-4 block font-display text-sm font-extrabold">
                {t('Pesan', 'Message')}
                <textarea
                  name="message"
                  required
                  minLength={5}
                  maxLength={5000}
                  rows={4}
                  placeholder={t('Ceritakan proyek atau posisinya...', 'Tell me about the project or role...')}
                  className={cn(field, 'resize-y')}
                />
              </label>
              <TurnstileField onToken={handleTurnstileToken} resetKey={turnstileResetKey} className="mt-4" />
              <div className="mt-5 flex justify-end">
                <button
                  type="submit"
                  disabled={sending || (turnstileEnabled && !turnstileToken)}
                  className={cn(
                    inkButton.base,
                    inkButton.brand,
                    sending ? 'disabled:cursor-wait disabled:opacity-70' : 'disabled:cursor-not-allowed disabled:opacity-60'
                  )}
                >
                  {sending ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-5 w-5" aria-hidden="true" />}
                  {sending ? t('Mengirim...', 'Sending...') : t('Kirim', 'Send')}
                </button>
              </div>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
