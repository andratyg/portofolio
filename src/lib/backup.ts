import type {
  BlogPost,
  Certificate,
  Experience,
  PortfolioStats,
  ProfileData,
  Project,
  ShortLink,
  TechSkill,
  Testimonial,
} from '@/lib/types';

export interface Backup {
  exportedAt?: string;
  projects: Project[];
  certificates: Certificate[];
  testimonials: Testimonial[];
  experiences: Experience[];
  blogs: BlogPost[];
  techSkills: TechSkill[];
  shortLinks: ShortLink[];
  profile?: ProfileData;
  stats?: PortfolioStats;
}

/** The lists in a backup and what the admin calls them, in the order the question names them. */
const LISTS = [
  ['projects', 'proyek'],
  ['certificates', 'sertifikat'],
  ['experiences', 'riwayat'],
  ['techSkills', 'tech skill'],
  ['blogs', 'artikel blog'],
  ['testimonials', 'testimoni'],
  ['shortLinks', 'short link'],
] as const;

const isObject = (value: unknown) => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Reads the text of a backup file. Throws an Error whose message the admin can show as it is. */
export function readBackup(json: string): Backup {
  let file: any;
  try {
    file = JSON.parse(json);
  } catch {
    throw new Error('Berkas ini tidak bisa dibaca. Mungkin rusak, atau bukan berkas cadangan.');
  }

  const backup: Backup = {
    exportedAt: typeof file?.exportedAt === 'string' ? file.exportedAt : undefined,
    projects: file?.projects,
    certificates: file?.certificates,
    // Older files do not have the rest.
    testimonials: file?.testimonials ?? [],
    experiences: file?.experiences ?? [],
    blogs: file?.blogs ?? [],
    techSkills: file?.techSkills ?? [],
    shortLinks: file?.shortLinks ?? [],
    profile: file?.profile ?? undefined,
    stats: file?.stats ?? undefined,
  };
  if (!LISTS.every(([kind]) => Array.isArray(backup[kind])) || ![backup.profile ?? {}, backup.stats ?? {}].every(isObject)) {
    throw new Error('Berkas ini bukan cadangan portofolio, atau isinya sudah berubah.');
  }

  for (const [kind, name] of LISTS) {
    const items: any[] = backup[kind];
    const broken = items.findIndex((item) => {
      // The id becomes the last part of the path in Firestore.
      const id = (kind === 'shortLinks' && item?.slug) || item?.id;
      return typeof id !== 'string' || !id || id.includes('/');
    });
    if (broken >= 0) throw new Error(`Cadangan ini rusak: ${name} ke-${broken + 1} tidak punya id yang bisa dipakai.`);
  }
  return backup;
}

/** What the file holds, for the question asked before restoring: ["10 proyek", "17 sertifikat", ...]. Empty kinds are left out. */
export function backupContents(backup: Backup): string[] {
  const lists = LISTS.filter(([kind]) => backup[kind].length > 0).map(([kind, name]) => `${backup[kind].length} ${name}`);
  const rest = [backup.profile && 'profil', backup.stats && 'angka statistik'].filter(Boolean).join(' dan ');
  return rest ? [...lists, rest] : lists;
}
