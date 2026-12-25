"use client";

import React, { useMemo, useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowDown, FileText } from 'lucide-react';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useT } from '@/components/site/ui';
import { smoothScrollTo } from '@/lib/smooth-scroll';
import { certificateTitle, sortCertificates } from '@/lib/certificate';
import { resolveSafeCvUrl } from '@/lib/cv-storage';
import { isOngoing } from '@/lib/journey';
import { resolveOwnerName, type ProfileData, type Project } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Lamp } from './lamp';

/** First four-digit year in free text such as "2023 - 2026". */
export const startYear = (value?: string) => {
  const match = (value ?? '').match(/\d{4}/);
  return match ? Number(match[0]) : 0;
};

const STOPS = ['meja', 'rak', 'kalender', 'lemari', 'jendela'] as const;
type Stop = (typeof STOPS)[number];

/** Where the torch points for each stop, in the scene's 400 x 300 units: centre and radius. */
const TORCH: Record<Stop, { x: number; y: number; r: number }> = {
  meja: { x: 120, y: 172, r: 86 },
  rak: { x: 240, y: 92, r: 62 },
  kalender: { x: 342, y: 70, r: 48 },
  lemari: { x: 344, y: 197, r: 60 },
  jendela: { x: 92, y: 92, r: 74 },
};

/** Clickable area of each object, in the same units: x, y, width, height. */
const HOTSPOT: Record<Exclude<Stop, 'meja'>, [number, number, number, number]> = {
  rak: [184, 40, 112, 82],
  kalender: [306, 20, 72, 96],
  lemari: [296, 140, 96, 114],
  jendela: [20, 30, 144, 126],
};

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

const BOOK_W = [9, 7, 10, 8, 11, 7, 9];
const BOOK_H = [26, 21, 28, 24, 19, 27, 23];
const BOOK_FILL = ['fill-sheet', 'fill-pop', 'fill-brand-soft'];

/** One book per saved project, standing on the two shelf planks (top edges at y 72 and 114). */
function Books({ count }: { count: number }) {
  const books: React.ReactNode[] = [];
  const planks = [72, 114];
  let i = 0;
  for (const plankY of planks) {
    let x = 192;
    const perPlank = plankY === 72 ? Math.ceil(count / 2) : count - Math.ceil(count / 2);
    for (let n = 0; n < perPlank && x < 244; n++, i++) {
      const w = BOOK_W[i % BOOK_W.length];
      const h = BOOK_H[i % BOOK_H.length];
      // The last book on a plank leans on the one before it.
      const lean = n === perPlank - 1 && n > 0 ? `rotate(-14 ${x} ${plankY})` : undefined;
      books.push(
        <rect
          key={i}
          x={lean ? x + 2 : x}
          y={plankY - h}
          width={w}
          height={h}
          rx="1"
          transform={lean}
          className={cn(BOOK_FILL[i % BOOK_FILL.length], 'stroke-ink')}
          strokeWidth="2"
        />,
      );
      x += w + 1;
    }
  }
  return <>{books}</>;
}

/** Trophies and plaques in the cabinet, one per certificate, three to a shelf. */
function Trophies({ count }: { count: number }) {
  const shelves = [176, 213, 250];
  const xs = [318, 344, 370];
  return (
    <>
      {Array.from({ length: Math.min(count, 9) }, (_, i) => {
        const b = shelves[Math.floor(i / 3)];
        const x = xs[i % 3];
        if (i % 3 === 1) {
          return (
            <g key={i}>
              <rect x={x - 7} y={b - 22} width="14" height="20" rx="1" className="fill-sheet stroke-ink" strokeWidth="1.5" />
              <circle cx={x} cy={b - 12} r="3.5" className="fill-pop stroke-ink" strokeWidth="1" />
            </g>
          );
        }
        return (
          <g key={i} className="stroke-ink" strokeWidth="1.5">
            <path d={`M${x - 7} ${b - 25} L${x + 7} ${b - 25} L${x + 5} ${b - 14} L${x - 5} ${b - 14} Z`} className="fill-pop" />
            <rect x={x - 1.2} y={b - 14} width="2.4" height="7" className="fill-pop" strokeWidth="1" />
            <rect x={x - 5} y={b - 7} width="10" height="5" className="fill-sheet" />
          </g>
        );
      })}
    </>
  );
}

/** The room itself, drawn flat in ink and paper. Decorative: the buttons on top carry the meaning. */
function RoomDrawing({ books, trophies, year, lampOn }: { books: number; trophies: number; year: string; lampOn: boolean }) {
  return (
    <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {/* Wall and floor. */}
      <rect width="400" height="300" className="fill-brand" />
      <rect y="252" width="400" height="48" className="fill-brand-deep" />
      <path d="M0 252 H400 M0 272 H400 M0 290 H400" className="stroke-ink" strokeWidth="2" />

      {/* Window: night sky, Mount Salak, the city with a few lights still on. */}
      <rect x="28" y="34" width="128" height="112" className="fill-brand-deep" />
      {[[44, 46, 2], [70, 58, 2], [104, 44, 2], [56, 72, 1.5], [112, 68, 1.5], [148, 78, 1.5]].map(([x, y, s]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={s} height={s} className="fill-brand-soft" />
      ))}
      <circle cx="130" cy="58" r="10" className="fill-sheet" />
      <circle cx="135" cy="54" r="9" className="fill-brand-deep" />
      <path d="M28 124 L58 100 L72 107 L100 80 L128 103 L156 94 V146 H28 Z" className="fill-brand" />
      {[[30, 124, 14, 22], [46, 116, 12, 30], [60, 128, 18, 18], [80, 112, 10, 34], [92, 120, 16, 26], [110, 130, 14, 16], [126, 118, 12, 28], [140, 126, 16, 20]].map(([x, y, w, h]) => (
        <rect key={`b${x}`} x={x} y={y} width={w} height={h} className="fill-ink" />
      ))}
      {[[34, 129], [49, 120], [49, 127], [64, 133], [83, 117], [83, 124], [96, 125], [101, 131], [129, 122], [144, 131]].map(([x, y]) => (
        <rect key={`l${x}-${y}`} x={x} y={y} width="3" height="3" className="fill-pop" />
      ))}
      <path d="M92 34 V146 M28 90 H156" className="stroke-sheet" strokeWidth="4" />
      <rect x="28" y="34" width="128" height="112" className="fill-none stroke-sheet" strokeWidth="6" />
      <rect x="24" y="30" width="136" height="120" className="fill-none stroke-ink" strokeWidth="2" />
      <rect x="18" y="146" width="148" height="8" rx="1" className="fill-sheet stroke-ink" strokeWidth="2" />

      {/* Shelf of projects. */}
      <Books count={books} />
      {/* Things that live on the shelf next to the books: a camera, a plant, tapes and a game. */}
      <rect x="254" y="57" width="30" height="15" rx="2" className="fill-ink stroke-ink" strokeWidth="2" />
      <rect x="258" y="52" width="9" height="5" className="fill-brand-soft stroke-ink" strokeWidth="1.5" />
      <circle cx="270" cy="64.5" r="5.5" className="fill-sheet stroke-ink" strokeWidth="2" />
      <circle cx="270" cy="64.5" r="2" className="fill-ink" />
      <path d="M248 72 L246 62 H238 L236 72 Z" className="fill-pop stroke-ink" strokeWidth="1.5" />
      <path d="M241 62 C238 55 234 54 233 50 M242 62 C243 54 247 52 249 49 M241.5 62 V52" className="fill-none stroke-brand-soft" strokeWidth="2" strokeLinecap="round" />
      {[0, 1, 2].map((k) => (
        <g key={`tape${k}`}>
          <rect x={250 + (k % 2) * 3} y={106 - k * 7} width="24" height="7" rx="1" className={cn(k === 1 ? 'fill-pop' : 'fill-sheet', 'stroke-ink')} strokeWidth="1.5" />
        </g>
      ))}
      <rect x="278" y="100" width="12" height="14" rx="2" className="fill-brand-soft stroke-ink" strokeWidth="1.5" />
      <rect x="280" y="102" width="8" height="5" className="fill-ink" />
      <rect x="186" y="72" width="108" height="6" className="fill-sheet stroke-ink" strokeWidth="2" />
      <rect x="186" y="114" width="108" height="6" className="fill-sheet stroke-ink" strokeWidth="2" />

      {/* Wall calendar, hung from a nail. */}
      <path d="M342 24 L318 38 M342 24 L366 38" className="stroke-ink" strokeWidth="1.5" />
      <circle cx="342" cy="24" r="2.5" className="fill-ink" />
      <rect x="312" y="36" width="60" height="76" rx="2" className="fill-sheet stroke-ink" strokeWidth="2.5" />
      <rect x="312" y="36" width="60" height="18" className="fill-pop stroke-ink" strokeWidth="2.5" />
      {year && (
        <text x="342" y="49.5" textAnchor="middle" className="fill-ink font-display" fontSize="11" fontWeight="800">
          {year}
        </text>
      )}
      {Array.from({ length: 24 }, (_, i) => (
        <rect key={`d${i}`} x={317 + (i % 6) * 8.5} y={60 + Math.floor(i / 6) * 11} width="6" height="6" className="fill-line" />
      ))}
      <circle cx="345.5" cy="85" r="5.5" className="fill-none stroke-pop" strokeWidth="2" />

      {/* Certificate cabinet. */}
      <rect x="298" y="142" width="92" height="110" className="fill-brand-deep stroke-sheet" strokeWidth="3" />
      <path d="M300 178 H388 M300 215 H388" className="stroke-sheet" strokeWidth="2" />
      <Trophies count={trophies} />

      {/* Desk, with the laptop and a mug. The lamp is a button, placed over this drawing. */}
      <path d="M24 204 h7 v48 h-7 Z M236 204 h7 v48 h-7 Z" className="fill-sheet stroke-ink" strokeWidth="2" />
      <rect x="170" y="204" width="58" height="16" className="fill-sheet stroke-ink" strokeWidth="2" />
      <circle cx="199" cy="212" r="1.8" className="fill-ink" />
      <rect x="14" y="196" width="240" height="8" rx="1" className="fill-sheet stroke-ink" strokeWidth="2.5" />
      <rect x="116" y="150" width="76" height="44" rx="3" className="fill-brand-deep stroke-sheet" strokeWidth="3" />
      {[[124, 159, 30, 'fill-pop'], [124, 166, 44, 'fill-brand-soft'], [130, 173, 36, 'fill-brand-soft'], [130, 180, 22, 'fill-pop'], [124, 187, 28, 'fill-brand-soft']].map(([x, y, w, c]) => (
        <rect key={`c${y}`} x={x} y={y} width={w} height="3" className={String(c)} />
      ))}
      <rect x="108" y="193" width="92" height="4" rx="1" className="fill-sheet stroke-ink" strokeWidth="2" />
      <path d="M226 182 h4 a4 4 0 0 1 0 8 h-4" className="fill-none stroke-ink" strokeWidth="2" />
      <rect x="212" y="178" width="14" height="18" rx="2" className="fill-sheet stroke-ink" strokeWidth="2" />
      <path d="M216 173 q3 -4 0 -8 M222 173 q3 -4 0 -8" className="fill-none stroke-brand-soft" strokeWidth="1.5" />

      {/* The lamp's light: a flat wedge from the shade down to the desk. */}
      <polygon
        points="65,150 86,146 168,196 84,196"
        className={cn('fill-pop transition-opacity duration-300', lampOn ? 'opacity-[0.22]' : 'opacity-0')}
      />
    </svg>
  );
}

/**
 * Home hero for the night room: the room stays on screen for five scroll stops,
 * and a torch moves from object to object. The card beside it says what the lit
 * object holds and links to that section.
 */
export function RoomTour({ featuredProject, initialProfile }: { featuredProject: Project | null; initialProfile?: ProfileData }) {
  const t = useT();
  const { language } = useLanguage();
  const { profile: storeProfile, projects, experiences, certificates } = useProjectStore();
  const profile = storeProfile ?? initialProfile;
  const cvUrl = resolveSafeCvUrl(profile?.cvUrl);
  const name = resolveOwnerName(profile?.name);
  const words = name.split(' ');
  const last = words.pop();

  const ref = useRef<HTMLElement>(null);
  const [stop, setStop] = useState(0);
  const [lampOn, setLampOn] = useState(true);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setStop(Math.min(STOPS.length - 1, Math.max(0, Math.round(v * (STOPS.length - 1)))));
  });

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    setStop(i);
    smoothScrollTo(top + (range * i) / (STOPS.length - 1));
  };

  const title = (p: Project) => (language === 'id' ? p.titleId || p.titleEn : p.titleEn || p.titleId);
  const featured = featuredProject ?? projects.find((p) => p.featured) ?? projects[0] ?? null;
  // Start and end years, so the last one is when the last entry ended.
  const years = useMemo(() => experiences.flatMap((e) => (e.year?.match(/\d{4}/g) ?? []).map(Number)), [experiences]);
  const latestCert = useMemo(() => sortCertificates(certificates)[0], [certificates]);
  const first = years.length ? Math.min(...years) : 0;
  const lastYear = years.length ? Math.max(...years) : 0;
  const ongoing = experiences.some((e) => isOngoing(e.year));
  const until = ongoing ? t('sekarang', 'now') : lastYear;

  const card: Record<Stop, { label: string; body: string; href: string; action: string }> = {
    meja: {
      label: t('Meja', 'The desk'),
      body: t(
        'Siswa PPLG di SMK Wikrama Bogor. Saya membangun aplikasi web dengan Next.js dan Firebase. Di luar itu: game, foto, dan musik.',
        'PPLG student at SMK Wikrama Bogor. I build web apps with Next.js and Firebase. Outside of that: games, photos and music.',
      ),
      href: '#portfolio',
      action: t('Lihat karya', 'See the work'),
    },
    rak: {
      label: t('Rak', 'The shelf'),
      body:
        projects.length === 0
          ? t('Belum ada karya.', 'No work yet.')
          : t(`${projects.length} karya.`, `${projects.length} projects.`) +
            (featured ? t(` Yang paling saya banggakan: ${title(featured)}.`, ` The one I'm proudest of: ${title(featured)}.`) : ''),
      href: '#portfolio',
      action: t('Lihat karya', 'See the work'),
    },
    kalender: {
      label: t('Kalender', 'The calendar'),
      body:
        experiences.length === 0
          ? t('Belum ada riwayat.', 'No entries yet.')
          : t(`${experiences.length} riwayat sekolah dan pengalaman`, `${experiences.length} school and work entries`) +
            (first && (ongoing || first !== lastYear)
              ? t(`, dari ${first} sampai ${until}.`, `, from ${first} to ${until}.`)
              : first
                ? t(`, tahun ${first}.`, `, in ${first}.`)
                : '.'),
      href: '#journey',
      action: t('Lihat riwayat', 'See the history'),
    },
    lemari: {
      label: t('Lemari', 'The cabinet'),
      body:
        certificates.length === 0
          ? t('Belum ada sertifikat.', 'No certificates yet.')
          : t(`${certificates.length} sertifikat.`, `${certificates.length} certificates.`) +
            (latestCert ? t(` Yang terbaru: ${certificateTitle(latestCert, language)}.`, ` The newest: ${certificateTitle(latestCert, language)}.`) : ''),
      href: '#certificates',
      action: t('Lihat sertifikat', 'See the certificates'),
    },
    jendela: {
      label: t('Jendela', 'The window'),
      body: t(
        'Saya tinggal di Bogor. Kalau mau ngobrol soal magang atau proyek, kirim pesan.',
        'I live in Bogor. To talk about an internship or a project, send a message.',
      ),
      href: '#contact',
      action: t('Kirim pesan', 'Send a message'),
    },
  };

  const current = STOPS[stop];
  const torch = TORCH[current];
  const objectLabel = (s: Stop) => t(`Sorot ${card[s].label.toLowerCase()}`, `Light up ${card[s].label.toLowerCase()}`);

  return (
    <section id="hero" ref={ref} className="relative h-[260svh] bg-brand-deep lg:h-[340svh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-6xl gap-5 px-4 pb-6 pt-20 sm:px-6 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-6 lg:pt-16">
          <div className="lg:col-span-5 lg:row-start-1 lg:self-end">
            <p className="font-hand text-2xl text-pop">{t('malam, saya', "evening, I'm")}</p>
            <h1 className="mt-1 text-[clamp(2.25rem,5.6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-white">
              {words.join(' ')} {last && <span className="text-brand-soft">{last}</span>}
            </h1>
          </div>

          {/* The room: drawing, lamp, torch, then the clickable objects on top. */}
          <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:self-center">
            <div className="relative mx-auto aspect-[4/3] w-full max-w-[min(100%,calc((100svh-25rem)*4/3))] overflow-hidden rounded-lg border-[3px] border-sheet lg:max-w-[min(100%,calc((100svh-8rem)*4/3))]">
              <RoomDrawing books={Math.min(projects.length, 10)} trophies={certificates.length} year={lastYear ? String(lastYear) : ''} lampOn={lampOn} />
              {/* Scene units 30..90 x 121..196: the base stands on the desk top at y 196. */}
              <Lamp
                on={lampOn}
                onToggle={() => setLampOn((v) => !v)}
                className="absolute left-[7.5%] top-[40.33%] h-[25%] w-[15%]"
              />
              {/* The torch: a clear circle, everything around it in ink. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-pop/50 transition-[left,top,width,box-shadow] duration-700 ease-out motion-reduce:transition-none"
                style={{
                  left: pct(torch.x, 400),
                  top: pct(torch.y, 300),
                  width: pct(torch.r * 2, 400),
                  boxShadow: `0 0 0 200vmax rgb(var(--ink) / ${lampOn ? 0.62 : 0.8})`,
                }}
              />
              {(Object.keys(HOTSPOT) as Exclude<Stop, 'meja'>[]).map((s) => {
                const [x, y, w, h] = HOTSPOT[s];
                return (
                  <button
                    key={s}
                    type="button"
                    aria-label={objectLabel(s)}
                    aria-pressed={current === s}
                    onClick={() => goTo(STOPS.indexOf(s))}
                    className="absolute rounded-md outline-2 outline-offset-2 hover:outline-dashed hover:outline-pop/70"
                    style={{ left: pct(x, 400), top: pct(y, 300), width: pct(w, 400), height: pct(h, 300) }}
                  />
                );
              })}
              <button
                type="button"
                aria-label={objectLabel('meja')}
                aria-pressed={current === 'meja'}
                onClick={() => goTo(0)}
                className="absolute rounded-md outline-2 outline-offset-2 hover:outline-dashed hover:outline-pop/70"
                style={{ left: pct(106, 400), top: pct(146, 300), width: pct(152, 400), height: pct(58, 300) }}
              />
            </div>
          </div>

          <div className="lg:col-span-5 lg:row-start-2 lg:self-start">
            <div key={current} className="night-swap ink-box min-h-[10.5rem] bg-sheet p-5 text-ink sm:p-6">
              <p className="font-display text-sm font-extrabold text-ink-muted">{card[current].label}</p>
              <p className="mt-2 text-lg leading-snug">{card[current].body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={card[current].href}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-ink px-4 font-display font-extrabold text-sheet transition-transform hover:-translate-y-0.5"
                >
                  {card[current].action}
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
                {current === 'meja' && (
                  <>
                    <a
                      href="#contact"
                      className="inline-flex min-h-[44px] items-center rounded-md border-2 border-ink px-4 font-display font-extrabold text-ink transition-colors hover:bg-ink hover:text-sheet"
                    >
                      {t('Hubungi saya', 'Get in touch')}
                    </a>
                    {cvUrl && (
                      <a
                        href={cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 font-display font-extrabold text-ink underline decoration-2 underline-offset-4 hover:text-brand"
                      >
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        {t('Unduh CV', 'Download CV')}
                      </a>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="mt-2 flex items-center gap-3">
              <ol className="flex">
                {STOPS.map((s, i) => (
                  <li key={s}>
                    <button
                      type="button"
                      aria-label={card[s].label}
                      aria-current={current === s ? 'step' : undefined}
                      onClick={() => goTo(i)}
                      className="grid h-11 w-9 place-items-center"
                    >
                      <span
                        className={cn(
                          'block h-2.5 rounded-full transition-[width,background-color] duration-300',
                          current === s ? 'w-6 bg-pop' : 'w-2.5 bg-brand-soft/50',
                        )}
                      />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
