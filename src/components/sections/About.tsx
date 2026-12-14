"use client";

import React, { useRef, useState } from 'react';
import { m as motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { SkillIcon } from '@/components/common/SkillIcon';
import { Reveal, SectionHeading, useT } from '@/components/site/ui';

/** One word of the bio. It brightens from faint to white as the reader scrolls past. */
function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.28, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.28em] inline-block">
      {word}
    </motion.span>
  );
}

function ScrollFillText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });
  const words = text.split(/\s+/).filter(Boolean);
  const className = 'font-display text-[clamp(1.4rem,2.8vw,2.25rem)] font-bold leading-[1.2] tracking-[-0.02em] text-white';

  if (reduce) {
    return (
      <p ref={ref} className={className}>
        {text}
      </p>
    );
  }

  return (
    <p ref={ref} className={className}>
      {/* Screen readers get the sentence once, not word by word. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <Word
            key={`${word}-${i}`}
            word={word}
            progress={scrollYProgress}
            range={[i / words.length, Math.min(1, (i + 1) / words.length + 0.04)]}
          />
        ))}
      </span>
    </p>
  );
}

/** Splits off the first sentence to set large, unless the whole bio is short enough for that. */
export function splitLead(text: string): [string, string] {
  if (text.length <= 160) return [text, ''];
  const end = text.search(/[.!?](\s|$)/);
  // No short first sentence: the whole bio reads at body size.
  if (end < 0 || end > 220) return ['', text];
  return [text.slice(0, end + 1), text.slice(end + 1).trim()];
}

export const About = ({ headingAs = 'h2' }: { headingAs?: 'h1' | 'h2' } = {}) => {
  const { language } = useLanguage();
  const t = useT();
  const { play } = useAudioFX();
  const { profile, projects, certificates, techSkills } = useProjectStore();
  const [pressed, setPressed] = useState<string | null>(null);

  // How many saved projects list this tool among their technologies.
  const usedIn = (skill: string) => {
    const key = skill.toLowerCase();
    return projects.filter((p) => (p.technologies ?? []).some((tech) => tech.toLowerCase().includes(key))).length;
  };
  const pressedCount = pressed ? usedIn(pressed) : 0;

  const bio = (language === 'id' ? profile.aboutMeId || profile.aboutMeEn : profile.aboutMeEn || profile.aboutMeId) ?? '';
  // The first sentence is set large; the rest of a long bio reads at body size.
  const [lead, rest] = splitLead(bio.trim());

  // Figma-style properties panel, filled with real data only.
  const properties = [
    { label: t('Sekolah', 'School'), value: 'SMK Wikrama Bogor' },
    { label: t('Jurusan', 'Major'), value: 'PPLG' },
    { label: t('Tinggal di', 'Based in'), value: 'Bogor' },
    projects.length > 0 && { label: t('Karya', 'Work'), value: String(projects.length) },
    certificates.length > 0 && { label: t('Sertifikat', 'Certificates'), value: String(certificates.length) },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <section id="about" className="canvas-dots scroll-mt-20 border-t-2 border-ink bg-brand py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading as={headingAs} number="01" label={t('Tentang', 'About')} title={t('Sedikit tentang saya', 'A bit about me')} />

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {bio ? (
              <>
                {lead && <ScrollFillText text={lead} />}
                {rest && <p className="mt-8 first:mt-0 max-w-prose text-lg leading-relaxed text-white">{rest}</p>}
              </>
            ) : (
              <p className="text-brand-soft">{t('Bio belum diisi.', 'No bio yet.')}</p>
            )}
          </div>

          <div className="space-y-10 lg:col-span-5">
            <Reveal>
              <div className="ink-box overflow-hidden bg-sheet text-ink">
                <p className="border-b-2 border-ink bg-ink px-4 py-2 font-code text-xs text-white">
                  {t('Properti · nara.fig', 'Properties · nara.fig')}
                </p>
                <dl className="divide-y divide-line">
                  {properties.map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt className="font-code text-xs uppercase tracking-[0.08em] text-ink-muted">{item.label}</dt>
                      <dd className="font-display text-base font-extrabold">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>

            {techSkills.length > 0 && (
              <Reveal delay={0.08}>
                <h3 className="font-code text-sm text-brand-soft">{t('# alat yang sering saya pakai', '# tools I use often')}</h3>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {techSkills.map((skill) => (
                    <li key={skill.id}>
                      {/* Keycaps sink when pressed, like a mechanical keyboard. */}
                      <button
                        type="button"
                        onClick={() => {
                          play('click');
                          setPressed(skill.name);
                        }}
                        aria-pressed={pressed === skill.name}
                        data-pressed={pressed === skill.name}
                        className="keycap flex min-h-[52px] items-center gap-2 bg-sheet px-3.5 font-display text-sm font-extrabold text-ink"
                      >
                        <SkillIcon icon={skill.icon} name={skill.name} className="h-5 w-5 object-contain" size={20} />
                        {skill.name}
                      </button>
                    </li>
                  ))}
                </ul>
                <p role="status" aria-live="polite" className="mt-4 min-h-[1.75rem] font-hand text-2xl text-pop">
                  {pressed &&
                    (pressedCount > 0
                      ? t(`${pressed}: dipakai di ${pressedCount} proyek di bawah`, `${pressed}: used in ${pressedCount} project${pressedCount > 1 ? 's' : ''} below`)
                      : t(`${pressed}: belum tercatat di proyek`, `${pressed}: not listed on a project yet`))}
                  {!pressed && t('tekan salah satu tombolnya', 'press one of the keys')}
                </p>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
