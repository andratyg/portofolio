"use client";

import React, { useState } from 'react';
import { ArrowUpRight, Github, Instagram, Linkedin, Loader2, Mail, Send } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { TikTokIcon } from '@/components/icons/TikTokIcon';
import { Reveal, SectionHeading, inkButton, useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

type Status = 'idle' | 'sending' | 'sent' | 'error';

const handle = (url?: string) => url?.replace(/\/+$/, '').split('/').pop() ?? '';

export const Contact = () => {
  const t = useT();
  const { profile } = useProjectStore();
  const [status, setStatus] = useState<Status>('idle');

  const channels = [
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
  ].filter(Boolean) as { label: string; value: string; href: string; icon: React.ComponentType<{ className?: string }> }[];

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    // Honeypot: bots fill the hidden field, people never see it.
    if (data.get('_honey')) {
      setStatus('sent');
      form.reset();
      return;
    }

    setStatus('sending');
    try {
      const { collection, addDoc, initializeFirestore, getFirestore } = await import('firebase/firestore');
      const { initializeFirebase } = await import('@/firebase');
      const services = initializeFirebase();
      let db;
      try {
        db = initializeFirestore(services.firebaseApp, { experimentalAutoDetectLongPolling: true });
      } catch {
        db = getFirestore(services.firebaseApp);
      }
      await addDoc(collection(db, 'messages'), {
        name: String(data.get('name') ?? '').trim(),
        email: String(data.get('email') ?? '').trim(),
        message: String(data.get('message') ?? '').trim(),
        createdAt: new Date().toISOString(),
      });
      setStatus('sent');
      form.reset();
    } catch {
      setStatus('error');
    }
  };

  const field =
    'mt-2 block w-full rounded-md border-2 border-ink bg-paper px-4 py-3 text-base text-ink placeholder:text-ink-muted/70 focus:bg-sheet focus:outline-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-trayek';

  return (
    <section id="contact" className="scroll-mt-20 border-t-2 border-ink bg-angkot py-24 text-white sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-14 px-4 sm:px-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <SectionHeading
            invert
            number="05"
            label={t('Kontak', 'Contact')}
            title={t('Ada proyek atau lowongan magang?', 'Got a project or an internship?')}
            note={t('kabari saja, saya balas', 'drop a line, I reply')}
          />

          {channels.length > 0 && (
            <ul className="mt-10 space-y-3">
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
                      <span className="block font-display text-xs font-extrabold uppercase tracking-[0.1em] text-ink-muted">
                        {label}
                      </span>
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
          <form onSubmit={onSubmit} className="ink-box bg-sheet p-6 text-ink sm:p-8">
            <h3 className="font-display text-2xl font-extrabold tracking-[-0.02em]">
              {t('Kirim pesan langsung', 'Send a message')}
            </h3>
            <p className="mt-1 text-ink-muted">{t('Masuk ke kotak pesan saya.', 'It lands in my inbox.')}</p>

            <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="block font-display text-sm font-extrabold">
                {t('Nama', 'Name')}
                <input name="name" required minLength={2} maxLength={100} autoComplete="name" className={field} />
              </label>
              <label className="block font-display text-sm font-extrabold">
                Email
                <input name="email" type="email" required maxLength={150} autoComplete="email" className={field} />
              </label>
            </div>
            <label className="mt-5 block font-display text-sm font-extrabold">
              {t('Pesan', 'Message')}
              <textarea
                name="message"
                required
                minLength={5}
                maxLength={5000}
                rows={5}
                placeholder={t('Ceritakan proyek atau posisinya...', 'Tell me about the project or role...')}
                className={cn(field, 'resize-y')}
              />
            </label>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={status === 'sending'}
                className={cn(inkButton.base, inkButton.green, 'disabled:cursor-wait disabled:opacity-70')}
              >
                {status === 'sending' ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-5 w-5" aria-hidden="true" />
                )}
                {status === 'sending' ? t('Mengirim...', 'Sending...') : t('Kirim', 'Send')}
              </button>
              <p role="status" aria-live="polite" className="font-display font-bold">
                {status === 'sent' && <span className="text-angkot">{t('Terkirim. Terima kasih!', 'Sent. Thank you!')}</span>}
                {status === 'error' && (
                  <span className="text-rem">
                    {t('Gagal terkirim. Coba lagi atau pakai WhatsApp.', 'Could not send. Try again or use WhatsApp.')}
                  </span>
                )}
              </p>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
};
