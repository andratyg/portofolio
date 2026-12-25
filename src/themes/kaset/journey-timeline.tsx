"use client";

import React, { useId, useState } from 'react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { splitLead } from '@/components/sections/About';
import { getExperienceActivities, safeExperienceImageUrl } from '@/components/site/experience-dialog';
import { useT } from '@/components/site/ui';
import { educationPeriod, educationProgram } from '@/lib/education';
import { isOngoing, sortJourney, topTechnologies } from '@/lib/journey';
import type { Experience } from '@/lib/types';
import { cn } from '@/lib/utils';
import { paperLabel } from './labels';
import type { WorkspaceTab } from './scene-types';

const ACTIVITIES_SHOWN = 4;
const TOOLS_SHOWN = 12;

const heading = 'font-display text-2xl font-extrabold leading-tight text-white';
/** The rail and what stands beside it. Rows touch, so the line between two tiles has no gap. */
const row = 'grid grid-cols-[56px_minmax(0,1fr)] gap-x-3 sm:grid-cols-[72px_minmax(0,1fr)] sm:gap-x-6';

const pick = (language: string, id?: string, en?: string) => ((language === 'id' ? id || en : en || id) ?? '').trim();

/** The logo, or the first letters of the name when there is none to show. */
function LogoTile({ name, imageUrl }: { name: string; imageUrl?: string }) {
  const src = safeExperienceImageUrl(imageUrl);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const tile = 'h-14 w-14 shrink-0 rounded-md border-2 border-ink sm:h-[72px] sm:w-[72px]';

  if (!src || failedSrc === src) {
    return (
      <span
        aria-hidden="true"
        className={cn(tile, 'grid place-items-center bg-sheet font-display text-lg font-extrabold text-ink sm:text-xl')}
      >
        {name.slice(0, 3).trim()}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      decoding="async"
      width={72}
      height={72}
      onError={() => setFailedSrc(src)}
      className={cn(tile, 'bg-white object-contain p-1')}
    />
  );
}

/** One school or job: its logo on the rail and a paper card beside it. */
function JourneyEntry({ exp, endOfRail }: { exp: Experience; endOfRail: boolean }) {
  const t = useT();
  const { language } = useLanguage();
  const [showAll, setShowAll] = useState(false);
  const listId = useId();

  // Admin only requires a title and a year, so an entry without a company is headed by its title.
  const company = exp.company?.trim();
  const name = company || pick(language, exp.titleId, exp.titleEn);
  const program = company ? educationProgram(exp, language) : '';
  const description = pick(language, exp.descriptionId, exp.descriptionEn);
  const activities = getExperienceActivities(exp, language);
  const extra = activities.length - ACTIVITIES_SHOWN;
  const shown = showAll ? activities : activities.slice(0, ACTIVITIES_SHOWN);

  // The label takes the place of the period's last word, or it would read "2025 – Sekarang Sekarang".
  const period = educationPeriod(exp.year, language).replace(/\b(Sekarang|Present)$/, '');

  return (
    <li className={row}>
      <div className="flex flex-col items-center">
        <LogoTile name={name} imageUrl={exp.imageUrl} />
        {!endOfRail && <span aria-hidden="true" className="w-[3px] flex-1 bg-brand-soft/40" />}
      </div>

      <div
        className={cn(
          'grid content-start gap-5 break-words rounded-lg border-2 border-ink bg-sheet p-4 text-ink sm:p-6',
          activities.length > 0 && 'lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10',
          !endOfRail && 'mb-6 sm:mb-8',
        )}
      >
        <div className="min-w-0">
          {exp.year && (
            <p className="text-sm font-semibold tabular-nums text-ink-muted">
              {period}{' '}
              {isOngoing(exp.year) && (
                <span className="inline-block rounded-sm bg-pop px-1.5 text-ink">{t('Sekarang', 'Now')}</span>
              )}
            </p>
          )}
          <h4 className="mt-1 font-display text-xl font-extrabold leading-tight sm:text-[1.375rem]">{name}</h4>
          {program && <p className="mt-1 font-semibold">{program}</p>}
          {description && (
            <p className="mt-3 max-w-[65ch] whitespace-pre-line leading-relaxed text-ink-muted">{description}</p>
          )}
        </div>

        {activities.length > 0 && (
          <div className="min-w-0">
            <ul
              id={listId}
              aria-label={t(`Kegiatan di ${name}`, `Activities at ${name}`)}
              className="max-w-[65ch] list-disc space-y-2 pl-5 marker:text-ink-muted"
            >
              {shown.map((item, i) => (
                <li key={`${i}-${item}`}>{item}</li>
              ))}
            </ul>
            {extra > 0 && (
              <button
                type="button"
                onClick={() => setShowAll((open) => !open)}
                aria-expanded={showAll}
                aria-controls={listId}
                className="ml-5 mt-1 min-h-[44px] text-left font-display text-sm font-extrabold underline decoration-2 underline-offset-4 hover:decoration-4 active:translate-y-px"
              >
                {showAll
                  ? t('Tampilkan lebih sedikit', 'Show less')
                  : t(`Tampilkan ${extra} kegiatan lain`, `Show ${extra} more ${extra === 1 ? 'activity' : 'activities'}`)}
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

/** The Journey tab: schools and jobs from oldest to newest, the tools behind the work, then the bio. */
export function JourneyTimeline({ onOpenTab }: { onOpenTab?: (tab: WorkspaceTab) => void }) {
  const t = useT();
  const { language } = useLanguage();
  const { profile, experiences, projects, certificates, isLoading } = useProjectStore();

  const entries = sortJourney(experiences);
  const tools = topTechnologies(projects, TOOLS_SHOWN);

  const totals = [
    projects.length > 0 && t(`${projects.length} karya`, `${projects.length} project${projects.length === 1 ? '' : 's'}`),
    certificates.length > 0 &&
      t(`${certificates.length} sertifikat`, `${certificates.length} certificate${certificates.length === 1 ? '' : 's'}`),
  ].filter(Boolean);
  const showNow = isOngoing(entries.at(-1)?.year) && totals.length > 0;

  const [lead, rest] = splitLead(pick(language, profile.aboutMeId, profile.aboutMeEn));
  const facts = ([1, 2, 3, 4] as const)
    .map((n) => {
      const p = profile as unknown as Record<string, string | undefined>;
      return {
        label: pick(language, p[`highlight${n}LabelId`], p[`highlight${n}LabelEn`]),
        value: pick(language, p[`highlight${n}ValueId`], p[`highlight${n}ValueEn`]),
      };
    })
    .filter((fact) => fact.label && fact.value);
  const hasBio = Boolean(lead || rest);

  return (
    <div>
      <h3 className={heading}>{t('Sekolah dan pengalaman', 'School and experience')}</h3>
      {entries.length > 0 ? (
        <ol className="mt-5">
          {entries.map((exp, i) => (
            <JourneyEntry key={exp.id} exp={exp} endOfRail={!showNow && i === entries.length - 1} />
          ))}
          {showNow && (
            <li className={row}>
              <span aria-hidden="true" className="h-6 w-6 justify-self-center rounded-sm border-2 border-ink bg-pop" />
              <div>
                <h4 className="font-display text-xl font-extrabold leading-6 text-white">{t('Sekarang', 'Now')}</h4>
                <p className="mt-1 text-brand-soft">
                  {t(`${totals.join(' dan ')} sejauh ini`, `${totals.join(' and ')} so far`)}
                </p>
                {onOpenTab && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {projects.length > 0 && (
                      <button type="button" onClick={() => onOpenTab('portfolio')} className={paperLabel}>
                        {t('Lihat karya', 'See the work')}
                      </button>
                    )}
                    {certificates.length > 0 && (
                      <button type="button" onClick={() => onOpenTab('certificates')} className={paperLabel}>
                        {t('Lihat sertifikat', 'See the certificates')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </li>
          )}
        </ol>
      ) : (
        <p className="mt-4 text-brand-soft">
          {isLoading ? t('Memuat riwayat...', 'Loading entries...') : t('Belum ada riwayat.', 'No entries yet.')}
        </p>
      )}

      {tools.length > 0 && (
        <div className="mt-12 sm:mt-14">
          <h3 className={heading}>{t('Teknologi yang sering saya pakai', 'Tools I use most')}</h3>
          <p className="mt-2 text-brand-soft">
            {t('Angka di samping nama adalah jumlah karya yang memakainya.', 'The number beside each name is how many projects use it.')}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {tools.map(([name, count]) => (
              <li key={name} className="max-w-full break-words rounded-md bg-sheet px-2.5 py-1 text-sm font-semibold text-ink">
                {name} <span className="ml-1 tabular-nums text-ink-muted">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(hasBio || facts.length > 0) && (
        <div className="mt-16 sm:mt-20">
          <h3 className={heading}>{t('Tentang saya', 'About me')}</h3>
          <div
            className={cn(
              'mt-4 grid gap-8 break-words',
              hasBio && facts.length > 0 && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16',
            )}
          >
            {hasBio && (
              <div className="min-w-0 max-w-[65ch] space-y-4">
                {lead && <p className="text-[1.375rem] font-semibold leading-snug text-white">{lead}</p>}
                {rest && <p className="whitespace-pre-line leading-relaxed text-brand-soft">{rest}</p>}
              </div>
            )}
            {facts.length > 0 && (
              <dl className="min-w-0 divide-y divide-brand-soft/30 self-start border-y border-brand-soft/30">
                {facts.map((fact) => (
                  <div key={fact.label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-x-4 py-3">
                    <dt className="text-sm text-brand-soft">{fact.label}</dt>
                    <dd className="font-semibold text-white">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
