"use client";

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, FileText } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { CursorTag, Ruler, SelectionBox, StickyNote } from '@/components/site/canvas';
import { Camera, DeskItem, GamePhone, Laptop, NowPlaying, Polaroid } from '@/components/site/desk';
import { inkButton, useT } from '@/components/site/ui';
import { resolveOwnerName, type ProfileData, type Project } from '@/lib/types';
import { cn } from '@/lib/utils';

const timing = (delay: number) => ({ '--d': `${delay}s` }) as React.CSSProperties;

export const Hero = ({
  initialFeaturedProject,
  initialProfile,
}: {
  initialFeaturedProject?: Project | null;
  initialProfile?: ProfileData;
}) => {
  const { language } = useLanguage();
  const t = useT();
  const { projects, profile } = useProjectStore();
  const deskRef = useRef<HTMLDivElement>(null);
  // Each camera shot bumps this key, replaying the flash and the polaroid wiggle.
  const [shots, setShots] = useState(0);

  const owner = profile?.name ? profile : initialProfile ?? profile;
  const name = resolveOwnerName(owner?.name);
  const words = name.split(' ');
  const last = words.pop() ?? '';
  const lines = [words.join(' '), last].filter(Boolean);

  const featured = projects.find((p) => p.featured) ?? projects[0] ?? initialFeaturedProject ?? null;
  const featuredTitle = featured
    ? language === 'id'
      ? featured.titleId || featured.titleEn
      : featured.titleEn || featured.titleId
    : '';
  const photo = owner?.profilePictureUrl || '/profile-fallback.jpg';
  const cvUrl = owner?.cvUrl?.trim();
  const shoot = () => setShots((n) => n + 1);

  return (
    <section id="hero" className="canvas-dots relative min-h-[100svh] overflow-hidden bg-brand text-white">
      <Ruler className="absolute inset-x-0 top-16 z-10" />

      {/* Desk items around the name (wide screens). They can be dragged anywhere inside this frame.
          The layer sits above the text column so items stay clickable where the two overlap. */}
      <div ref={deskRef} className="pointer-events-none absolute inset-x-0 bottom-0 top-24 z-[6] mx-auto hidden max-w-[1440px] xl:block">
        <DeskItem bounds={deskRef} rot={-7} delay={0.9} className="pointer-events-auto absolute left-[3%] top-[10%]">
          <GamePhone />
        </DeskItem>
        <DeskItem bounds={deskRef} rot={3} delay={1.05} className="pointer-events-auto absolute bottom-[8%] left-[2%]">
          <Laptop />
        </DeskItem>
        <DeskItem bounds={deskRef} rot={5} delay={1.0} className="pointer-events-auto absolute right-[3%] top-[6%]">
          <NowPlaying />
        </DeskItem>
        <DeskItem bounds={deskRef} rot={-4} delay={0.8} className="pointer-events-auto absolute right-[6%] top-[34%]">
          <Polaroid src={photo} name={name} shake={shots} />
        </DeskItem>
        <DeskItem bounds={deskRef} rot={-9} delay={1.15} className="pointer-events-auto absolute bottom-[7%] right-[17%]">
          <Camera onShoot={shoot} />
        </DeskItem>
      </div>

      <div className="relative z-[5] mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center justify-center px-4 pb-16 pt-32 text-center sm:px-6">
        <StickyNote rot={-5} delay={0.05} className="self-start sm:ml-6">
          {t('halo, saya', "hi, I'm")}
        </StickyNote>

        <SelectionBox
          delay={0.9}
          className="mt-6"
          cursor={<CursorTag name="Nara" delay={0.55} className="-bottom-12 -right-6 sm:-right-16" />}
        >
          <h1 className="font-display text-[clamp(3rem,min(10vw,13vh),7.5rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">
            {lines.map((line, i) => (
              <span key={line + i} className="block overflow-hidden pb-[0.06em]">
                <span style={timing(0.15 + i * 0.1)} className={cn('enter enter-rise block', i === lines.length - 1 && 'text-pop')}>
                  {line}
                  {i === lines.length - 1 && '.'}
                </span>
              </span>
            ))}
          </h1>
        </SelectionBox>

        <p style={timing(1.1)} className="enter enter-fade mt-16 max-w-xl text-lg leading-relaxed text-brand-soft sm:text-xl">
          {t(
            'Siswa PPLG di SMK Wikrama Bogor. Saya membangun aplikasi web dengan Next.js dan Firebase. Di luar itu: game, foto, dan musik.',
            'PPLG student at SMK Wikrama Bogor. I build web apps with Next.js and Firebase. Outside of that: games, photos and music.',
          )}
        </p>

        <div style={timing(1.2)} className="enter enter-fade mt-8 flex flex-wrap items-center justify-center gap-4">
          <a href="#portfolio" className={cn(inkButton.base, inkButton.pop)}>
            {t('Lihat karya', 'See my work')}
            <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
          </a>
          <a href="#contact" className={cn(inkButton.base, inkButton.sheet)}>
            {t('Hubungi saya', 'Get in touch')}
          </a>
          {cvUrl && (
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 font-display font-bold text-white underline decoration-2 underline-offset-4 hover:text-pop"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              {t('Unduh CV', 'Download CV')}
            </a>
          )}
        </div>

        {featured && (
          <Link
            href={`/projects/${featured.id}`}
            style={timing(1.3)}
            className="enter enter-fade group mt-8 inline-flex min-h-[44px] items-center gap-2 font-display text-sm font-bold text-brand-soft hover:text-white"
          >
            <span className="font-hand text-xl text-pop">{t('lagi dibanggakan:', 'currently proud of:')}</span>
            <span className="underline decoration-2 underline-offset-4">{featuredTitle}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        )}

        {/* Narrower screens: the same desk, laid out as a tray under the intro. Not draggable. */}
        <div className="mt-14 grid w-full grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 xl:hidden">
          <DeskItem rot={-4} delay={1.3}>
            <Polaroid src={photo} name={name} shake={shots} />
          </DeskItem>
          <div className="flex flex-col items-center gap-8">
            <DeskItem rot={4} delay={1.4}>
              <NowPlaying />
            </DeskItem>
            <DeskItem rot={-3} delay={1.5}>
              <GamePhone />
            </DeskItem>
            <DeskItem rot={-8} delay={1.6}>
              <Camera onShoot={shoot} />
            </DeskItem>
          </div>
        </div>
      </div>

      {shots > 0 && <div key={shots} aria-hidden="true" className="camera-flash pointer-events-none absolute inset-0 z-30 bg-white" />}
    </section>
  );
};
