"use client";

import React, { useMemo, useRef, useState } from 'react';
import { m as motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, FileText } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { CanvasIntro, CursorTag, Ruler, SelectionBox, StickyNote } from '@/components/site/canvas';
import { Camera, DeskItem, DeskPointerContext, DeskScrollContext, GamePhone, Laptop, NowPlaying, Polaroid } from '@/components/site/desk';
import { useActiveFrame } from '@/components/site/frame-cursor';
import { Doodle } from '@/components/site/pen';
import { ZoomLink } from '@/components/site/zoom-link';
import { inkButton, useT } from '@/components/site/ui';
import { resolveOwnerName, type ProfileData, type Project } from '@/lib/types';
import { resolveProfilePhoto } from '@/lib/seo';
import { cn } from '@/lib/utils';

const timing = (delay: number) => ({ '--d': `${delay}s` }) as React.CSSProperties;

export const Hero = ({
  initialFeaturedProject,
  initialProfile,
  greeting = ['halo, saya', "hi, I'm"],
  deskExtra,
  trayExtra,
}: {
  initialFeaturedProject?: Project | null;
  initialProfile?: ProfileData;
  /** The sticky note above the name, [Indonesian, English]. */
  greeting?: [string, string];
  /** A theme's own item on the draggable desk (wide screens). */
  deskExtra?: (desk: React.RefObject<HTMLDivElement | null>) => React.ReactNode;
  /** A theme's own item in the desk tray (narrower screens). */
  trayExtra?: React.ReactNode;
}) => {
  const { language } = useLanguage();
  const t = useT();
  const { projects, profile } = useProjectStore();
  const deskRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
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
  const photo = resolveProfilePhoto(owner?.profilePictureUrl);
  const cvUrl = owner?.cvUrl?.trim();
  const shoot = () => setShots((n) => n + 1);

  // While the "Nara" cursor is out pointing at section headings, the hero's copy hides.
  const cursorAway = useActiveFrame() !== null;

  // Mouse position over the hero, smoothed, for the desk's depth effect.
  const reduce = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 50, damping: 18, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 50, damping: 18, mass: 0.6 });
  const pointer = useMemo(() => ({ x: smoothX, y: smoothY }), [smoothX, smoothY]);
  // Where the mouse is along the ruler, in canvas pixels.
  const rulerX = useMotionValue(0);
  const rulerVisible = useMotionValue(0);
  const marker = useMemo(() => ({ x: rulerX, visible: rulerVisible }), [rulerX, rulerVisible]);
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    rulerX.set(e.clientX - e.currentTarget.getBoundingClientRect().left);
    rulerVisible.set(1);
    if (reduce) return;
    pointerX.set((e.clientX / window.innerWidth) * 2 - 1);
    pointerY.set((e.clientY / window.innerHeight) * 2 - 1);
  };
  const onPointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    rulerVisible.set(0);
  };

  // Scrolling away zooms out of the hero frame, as if pulling back on a Figma canvas:
  // the frame shrinks onto the darker canvas, the desk scatters and the copy sinks.
  const { scrollYProgress: leave } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const still = useMotionValue(0);
  const away = reduce ? still : leave;
  const frameScale = useTransform(away, [0, 1], [1, 0.88]);
  const copyY = useTransform(away, [0, 1], [0, 60]);
  const copyOpacity = useTransform(away, [0, 0.8], [1, 0.25]);
  const zoom = useTransform(frameScale, (v) => `${Math.round(v * 100)}%`);

  // Each camera shot prints the next project.
  const printable = projects.filter((p) => p.imageUrl);
  const printed = shots > 0 && printable.length > 0 ? printable[(shots - 1) % printable.length] : null;
  const print = printed
    ? {
        id: printed.id,
        title: (language === 'id' ? printed.titleId || printed.titleEn : printed.titleEn || printed.titleId) ?? '',
        image: printed.imageUrl,
      }
    : null;

  return (
    <motion.section
      ref={heroRef}
      id="hero"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={{ scale: frameScale, transformOrigin: '50% 100%' }}
      className="canvas-dots relative min-h-[100svh] overflow-hidden bg-brand text-white"
    >
      <CanvasIntro />
      <Ruler marker={marker} className="absolute inset-x-0 top-16 z-10" />
      <Doodle zoom={zoom} />

      {/* Desk items around the name (wide screens). They are dropped onto the desk one by one,
          drift against the mouse by depth, and can be dragged anywhere inside this frame.
          The layer sits above the text column so items stay clickable where the two overlap. */}
      <DeskScrollContext.Provider value={reduce ? null : leave}>
        <DeskPointerContext.Provider value={pointer}>
          <div ref={deskRef} className="pointer-events-none absolute inset-x-0 bottom-0 top-24 z-[6] mx-auto hidden max-w-[1440px] xl:block">
            <DeskItem bounds={deskRef} rot={-7} delay={0.95} depth={1} side={-1} className="pointer-events-auto absolute left-[3%] top-[10%]">
              <GamePhone />
            </DeskItem>
            <DeskItem bounds={deskRef} rot={3} delay={1.25} depth={0.5} side={-1} className="pointer-events-auto absolute bottom-[8%] left-[2%]">
              <Laptop />
            </DeskItem>
            <DeskItem bounds={deskRef} rot={5} delay={1.1} depth={0.7} side={1} className="pointer-events-auto absolute right-[3%] top-[4%]">
              <NowPlaying />
            </DeskItem>
            <DeskItem bounds={deskRef} rot={-4} delay={0.8} depth={1.3} side={1} className="pointer-events-auto absolute right-[6%] top-[40%]">
              <Polaroid src={photo} name={name} shake={shots} />
            </DeskItem>
            <DeskItem bounds={deskRef} rot={-9} delay={1.4} depth={0.9} side={1} className="pointer-events-auto absolute bottom-[7%] right-[17%]">
              <Camera onShoot={shoot} print={print} shot={shots} />
            </DeskItem>
            {deskExtra?.(deskRef)}
          </div>
        </DeskPointerContext.Provider>
      </DeskScrollContext.Provider>

      {/* From md to xl the desk tray sits in this column, above the pen toolbar at the
          bottom of the hero; the extra bottom padding keeps the tray clear of it,
          also while the copy sinks during the scroll-out. */}
      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="relative z-[5] mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center justify-center px-4 pb-16 pt-32 text-center sm:px-6 md:pb-40 xl:pb-16"
      >
        <StickyNote rot={-5} delay={0.05} className="self-start sm:ml-6">
          {t(greeting[0], greeting[1])}
        </StickyNote>

        <SelectionBox
          delay={0.9}
          className="mt-6"
          cursor={
            <span className={cn('transition-opacity duration-200', cursorAway ? 'opacity-0' : 'opacity-100 delay-700')}>
              <CursorTag name="Nara" delay={0.55} className="-bottom-12 -right-6 sm:-right-16" />
            </span>
          }
        >
          <h1 className="font-display text-[clamp(3rem,min(10vw,13vh),7.5rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">
            <span className="sr-only">{name}</span>
            {/* Each line rises out of a mask (clipped at the bottom only, so a letter can
                bounce upward). Every letter reacts to the pointer on its own. */}
            {lines.map((line, i) => (
              <span key={line + i} aria-hidden="true" className="block pb-[0.06em] [clip-path:inset(-60%_-10%_0_-10%)]">
                <span style={timing(0.15 + i * 0.1)} className={cn('enter enter-rise block', i === lines.length - 1 && 'text-pop')}>
                  {[...line, ...(i === lines.length - 1 ? ['.'] : [])].map((char, j) =>
                    char === ' ' ? (
                      ' '
                    ) : (
                      <span key={j} className="rubber inline-block">
                        {char}
                      </span>
                    ),
                  )}
                </span>
              </span>
            ))}
          </h1>
        </SelectionBox>

        <p style={timing(1.1)} className="enter enter-nudge mt-16 max-w-xl text-lg leading-relaxed text-brand-soft sm:text-xl">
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
          <ZoomLink
            href={`/projects/${featured.id}`}
            image={featured.imageUrl}
            style={timing(1.3)}
            className="enter enter-fade group mt-8 inline-flex min-h-[44px] items-center gap-2 font-display text-sm font-bold text-brand-soft hover:text-white"
          >
            <span className="font-hand text-xl text-pop">{t('lagi dibanggakan:', 'currently proud of:')}</span>
            <span className="underline decoration-2 underline-offset-4">{featuredTitle}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </ZoomLink>
        )}

        {/* Narrower screens: the same desk as a tray under the intro. Not draggable.
            On phones it is one row to swipe through, so the intro is not followed by
            a full screen of stacked objects; from 640px it is a two-column grid. */}
        <p className="mt-10 font-hand text-xl text-pop sm:hidden">{t('geser mejanya →', 'swipe the desk →')}</p>
        <div className="-mx-4 mt-2 flex w-[calc(100%+2rem)] snap-x snap-mandatory items-center gap-6 overflow-x-auto px-6 py-8 sm:mx-0 sm:mt-14 sm:grid sm:w-full sm:grid-cols-2 sm:justify-items-center sm:gap-8 sm:overflow-visible sm:p-0 xl:hidden">
          <DeskItem rot={-4} delay={1.3} className="shrink-0 snap-center">
            <Polaroid src={photo} name={name} shake={shots} />
          </DeskItem>
          <div className="contents sm:flex sm:flex-col sm:items-center sm:gap-8">
            <DeskItem rot={4} delay={1.4} className="shrink-0 snap-center">
              <NowPlaying />
            </DeskItem>
            <DeskItem rot={-3} delay={1.5} className="shrink-0 snap-center">
              <GamePhone />
            </DeskItem>
            <DeskItem rot={-8} delay={1.6} className="shrink-0 snap-center">
              <Camera onShoot={shoot} print={print} shot={shots} />
            </DeskItem>
            {trayExtra}
          </div>
        </div>
      </motion.div>

      {shots > 0 && <div key={shots} aria-hidden="true" className="camera-flash pointer-events-none absolute inset-0 z-30 bg-white" />}
    </motion.section>
  );
};
