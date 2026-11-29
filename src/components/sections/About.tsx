"use client";

import React, { useRef } from 'react';
import { m as motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { SkillIcon } from '@/components/common/SkillIcon';
import { Reveal, SectionHeading, useT } from '@/components/site/ui';

/** One word of the bio. It darkens from faint to ink as the reader scrolls past. */
function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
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

  const className =
    'font-display text-[clamp(1.5rem,3.2vw,2.5rem)] font-bold leading-[1.18] tracking-[-0.02em] text-ink';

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

export const About = () => {
  const { language } = useLanguage();
  const t = useT();
  const { profile, projects, certificates, techSkills } = useProjectStore();

  const bio = (language === 'id' ? profile.aboutMeId || profile.aboutMeEn : profile.aboutMeEn || profile.aboutMeId) ?? '';

  const facts = [
    { label: t('Sekolah', 'School'), value: t('SMK Wikrama Bogor, jurusan PPLG', 'SMK Wikrama Bogor, PPLG major') },
    { label: t('Tinggal di', 'Based in'), value: 'Bogor, Jawa Barat' },
    projects.length > 0 && { label: t('Karya', 'Work'), value: t(`${projects.length} proyek`, `${projects.length} projects`) },
    certificates.length > 0 && {
      label: t('Sertifikat', 'Certificates'),
      value: t(`${certificates.length} sertifikat`, `${certificates.length} certificates`),
    },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <section id="about" className="halftone scroll-mt-20 border-t-2 border-ink py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          number="01"
          label={t('Tentang', 'About')}
          title={t('Sedikit tentang saya', 'A bit about me')}
        />

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {bio ? (
              <ScrollFillText text={bio} />
            ) : (
              <p className="text-ink-muted">{t('Bio belum diisi.', 'No bio yet.')}</p>
            )}
          </div>

          <div className="space-y-8 lg:col-span-5">
            <Reveal>
              <dl className="ink-box divide-y-2 divide-ink bg-sheet">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex items-baseline justify-between gap-4 px-5 py-4">
                    <dt className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-ink-muted">
                      {fact.label}
                    </dt>
                    <dd className="text-right font-display text-base font-bold text-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            {techSkills.length > 0 && (
              <Reveal delay={0.08}>
                <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-ink-muted">
                  {t('Alat yang sering saya pakai', 'Tools I use often')}
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2.5">
                  {techSkills.map((skill) => (
                    <li
                      key={skill.id}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md border-2 border-ink bg-sheet px-3 font-display text-sm font-bold text-ink"
                    >
                      <SkillIcon icon={skill.icon} name={skill.name} className="h-5 w-5 object-contain" size={20} />
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
