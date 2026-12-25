import { resolveObjectURL } from 'node:buffer';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { backupContents, readBackup } from '@/lib/backup';

type Saved = Record<string, unknown>;

const { database, toasts } = vi.hoisted(() => ({
  database: {
    /** Every document, by its path. */
    documents: {} as Record<string, Record<string, unknown>>,
    /** Paths the admin could not read, or not yet. */
    unread: {} as Record<string, 'loading' | 'failed'>,
    online: true,
    /** Why the server turns a write down. */
    refusal: '',
    /** How often something was written, and how often the public pages were refreshed after it. */
    writes: 0,
    refreshes: 0,
  },
  toasts: [] as { variant?: string; title: string; description: string }[],
}));

/** Answers like the real hooks: no data while it loads, and none after it failed. */
function answer(path: string | null, data: unknown) {
  const unread = path ? database.unread[path] : undefined;
  return {
    data: !path || unread ? null : data,
    isLoading: unread === 'loading',
    error: unread === 'failed' ? new Error('Missing or insufficient permissions.') : null,
  };
}

vi.mock('@/firebase', () => ({
  useFirestore: () => ({}),
  useUser: () => ({ user: { uid: 'nara' } }),
  useCollection: (path: string | null) =>
    answer(
      path,
      Object.entries(database.documents)
        .filter(([at]) => at.startsWith(`${path}/`))
        .map(([at, data]) => ({ ...data, id: at.slice(at.indexOf('/') + 1) })),
    ),
  useDoc: (path: string | null) => answer(path, path === 'admins/nara' ? {} : (database.documents[path ?? ''] ?? null)),
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: (shown: (typeof toasts)[number]) => toasts.push(shown) }),
}));

vi.mock('firebase/firestore', () => {
  type Write = [path: string, data: Saved, options?: { merge?: boolean }];
  const save = (writes: Write[]) => {
    for (const [path, data, options] of writes) {
      database.documents[path] = options?.merge ? { ...database.documents[path], ...data } : data;
    }
    database.writes += 1;
  };
  return {
    doc: (_db: unknown, ...path: string[]) => path.join('/'),
    setDoc: async (...write: Write) => save([write]),
    getDocFromServer: async (path: string) => {
      if (!database.online) {
        throw Object.assign(new Error('Failed to get document because the client is offline.'), { code: 'unavailable' });
      }
      return { exists: () => path in database.documents };
    },
    writeBatch: () => {
      const writes: Write[] = [];
      return {
        set: (...write: Write) => writes.push(write),
        commit: async () => {
          // Without a connection the real one waits for it, and reports nothing.
          if (!database.online) return new Promise(() => {});
          if (database.refusal) throw new Error(database.refusal);
          save(writes);
        },
      };
    },
  };
});

vi.mock('@/app/actions/revalidate', () => ({ revalidatePortfolio: async () => (database.refreshes += 1) }));
vi.mock('@/lib/admin-id-token', () => ({ adminIdToken: async () => 'token' }));

import { ProjectStoreProvider, useProjectStore } from '@/stores/ProjectStore';

/** Every file the browser was told to download. */
const downloads: { name: string; url: string }[] = [];

vi.stubGlobal('window', { location: { pathname: '/admin' } });
vi.stubGlobal('document', {
  createElement: () => ({
    href: '',
    download: '',
    click() {
      downloads.push({ name: this.download, url: this.href });
    },
  }),
});
afterAll(() => vi.unstubAllGlobals());

const PROFILE = 'portfolioOwner/profile';
const NO_CV = { cvUrl: '', cvFileName: '', cvUpdatedAt: '', cvStoragePath: '' };

/** A small portfolio, the way Firestore has it. */
const PORTFOLIO: Record<string, Saved> = {
  'projects/kasir': { titleId: 'Aplikasi kasir', technologies: ['React'] },
  'projects/absensi': { titleId: 'Absensi', technologies: [] },
  'certificates/aws': { titleId: 'Dasar Cloud', year: 'Jan 9, 2026' },
  'testimonials/budi': { name: 'Budi', contentId: 'Rapi.' },
  'careerTimelineEntries/smk': { company: 'SMK Wikrama Bogor', year: '2025-NOW' },
  'blogs/1': { slug: 'hujan', titleId: 'Hujan', publishedAt: '2026-12-01T00:00:00.000Z' },
  'techSkills/react': { name: 'React', level: 80 },
  'shortLinks/cv': { slug: 'cv', originalUrl: 'https://example.com/cv', clickCount: 3 },
  [PROFILE]: {
    name: 'Nara Andra Tyaga',
    aboutMeId: 'Halo, saya Nara.',
    whatsAppNumber: '62811',
    linkedInProfileUrl: 'https://example.com/linkedin',
    githubProfileUrl: 'https://example.com/github',
    highlight4LabelId: '',
    resumeSummaryId: 'Ringkasan dari admin.',
    totalProjectsCompleted: 12,
    cvUrl: '/api/cv?v=lama',
    cvFileName: 'CV lama.pdf',
    cvUpdatedAt: '2026-12-01T00:00:00.000Z',
    cvStoragePath: 'firestore-cv:lama',
  },
};

/** The store as the dashboard has it after opening. */
function openAdmin() {
  let store: ReturnType<typeof useProjectStore> | undefined;
  const Dashboard = () => {
    store = useProjectStore();
    return null;
  };
  renderToStaticMarkup(
    <ProjectStoreProvider>
      <Dashboard />
    </ProjectStoreProvider>,
  );
  if (!store) throw new Error('The dashboard did not open');
  return store;
}

/** Makes a backup and gives the text of the file. */
async function backUp(): Promise<string> {
  await openAdmin().backupData();
  const file = resolveObjectURL(downloads.at(-1)?.url ?? '');
  if (!file) throw new Error('No backup was downloaded');
  return file.text();
}

beforeEach(() => {
  Object.assign(database, {
    documents: structuredClone(PORTFOLIO),
    unread: {},
    online: true,
    refusal: '',
    writes: 0,
    refreshes: 0,
  });
  toasts.length = 0;
  downloads.length = 0;
});

describe('a backup', () => {
  // Half past one at night in Bogor, still the day before in UTC.
  beforeEach(() => vi.useFakeTimers({ now: new Date('2026-12-24T18:30:00Z') }));
  afterEach(() => vi.useRealTimers());

  it('is named after the day in Bogor', async () => {
    await openAdmin().backupData();
    expect(downloads.map(({ name }) => name)).toEqual(['cadangan-portofolio-2026-12-25.json']);
  });

  it('says where the file is and what is not in it', async () => {
    await openAdmin().backupData();
    expect(toasts).toHaveLength(1);
    expect(toasts[0].variant).not.toBe('destructive');
    expect(toasts[0].description).toMatch(/cadangan-portofolio-2026-12-25\.json.*unduhan/);
    expect(toasts[0].description).toMatch(/pesan.*buku tamu.*PDF CV/i);
  });

  // An incomplete file looks like any other until the day it is needed.
  it('says how much is in the file', async () => {
    await openAdmin().backupData();
    expect(toasts[0].description).toContain('2 proyek, 1 sertifikat, 1 riwayat, 1 tech skill, 1 artikel blog, 1 testimoni, 1 short link, profil dan angka statistik');
  });

  it('is let go once the browser has had time to save it', async () => {
    await openAdmin().backupData();
    expect(resolveObjectURL(downloads[0].url)).toBeDefined();
    vi.runAllTimers();
    expect(resolveObjectURL(downloads[0].url)).toBeUndefined();
  });

  it.each([
    'projects',
    'certificates',
    'testimonials',
    'careerTimelineEntries',
    'blogs',
    'techSkills',
    'shortLinks',
    PROFILE,
  ])('is not made while %s is loading, or after it failed', async (path) => {
    for (const reason of ['loading', 'failed'] as const) {
      database.unread = { [path]: reason };
      await openAdmin().backupData();
    }
    expect(downloads).toEqual([]);
    expect(toasts.map(({ variant }) => variant)).toEqual(['destructive', 'destructive']);
    expect(toasts[0].description).toContain('Muat ulang');
  });

  it('is made when a list was read and has nothing in it', async () => {
    delete database.documents['testimonials/budi'];
    await openAdmin().backupData();
    expect(downloads).toHaveLength(1);
  });

  // Firestore then answers from its own empty cache, without an error.
  it('is not made without a connection, when every list looks empty', async () => {
    database.documents = {};
    await openAdmin().backupData();
    expect(downloads).toEqual([]);
    expect(toasts.map(({ variant }) => variant)).toEqual(['destructive']);
  });

  it('is not made when the connection was lost after the profile arrived', async () => {
    database.documents = { [PROFILE]: PORTFOLIO[PROFILE] };
    database.online = false;
    await openAdmin().backupData();
    expect(downloads).toEqual([]);
    expect(toasts.map(({ variant }) => variant)).toEqual(['destructive']);
    expect(toasts[0].description).toContain('internet');
  });
});

describe('reading a backup file', () => {
  const file = (changes: Saved) =>
    JSON.stringify({ version: '2.6.0', projects: [{ id: 'kasir' }], certificates: [{ id: 'aws' }], ...changes });

  it('gives back what was saved', async () => {
    const backup = readBackup(await backUp());
    expect(backup.projects.map(({ id }) => id)).toEqual(['kasir', 'absensi']);
    expect(backup.profile).toMatchObject({ aboutMeId: 'Halo, saya Nara.', whatsapp: '62811' });
    expect(backup.stats).toMatchObject({ completedProjects: '12' });
    expect(Date.parse(backup.exportedAt ?? '')).not.toBeNaN();
  });

  it('accepts one from before the newer lists, the profile and the numbers', () => {
    expect(readBackup(file({}))).toEqual({
      projects: [{ id: 'kasir' }],
      certificates: [{ id: 'aws' }],
      testimonials: [],
      experiences: [],
      blogs: [],
      techSkills: [],
      shortLinks: [],
    });
  });

  it.each([
    ['cut off halfway', '{"projects": ['],
    ['empty', ''],
  ])('refuses a file that is %s', (_, text) => {
    expect(() => readBackup(text)).toThrow(/tidak bisa dibaca/);
  });

  it.each([
    ['nothing', 'null'],
    ['a list', '[]'],
    ['a text', '"cadangan"'],
    ['the settings of something else', '{"name":"nextn","version":"0.1.0"}'],
    ['no certificates', '{"projects":[]}'],
    ['projects that are not a list', file({ projects: { id: 'kasir' } })],
    ['a newer list that is not a list', file({ blogs: 'hujan' })],
    ['a profile that is a list', file({ profile: [] })],
    ['numbers that are a text', file({ stats: '12' })],
  ])('refuses a file with %s', (_, text) => {
    expect(() => readBackup(text)).toThrow(/bukan cadangan portofolio/);
  });

  it.each([
    ['proyek ke-2', { projects: [{ id: 'kasir' }, { titleId: 'Tanpa id' }] }],
    ['sertifikat ke-1', { certificates: [{ id: '' }] }],
    ['riwayat ke-1', { experiences: [{ id: 'smk/2025' }] }],
    ['testimoni ke-1', { testimonials: [{ id: 7 }] }],
    ['artikel blog ke-1', { blogs: [{ slug: 'hujan' }] }],
    ['tech skill ke-1', { techSkills: [null] }],
    ['short link ke-1', { shortLinks: [{ id: 'cv', slug: 'cv/2026' }] }],
    ['short link ke-2', { shortLinks: [{ id: 'cv' }, { slug: '' }] }],
  ])('refuses a file where %s has no usable id', (item, changes) => {
    expect(() => readBackup(file(changes))).toThrow(item);
  });

  it('takes the slug of a short link for its id', () => {
    const shortLinks = [{ slug: 'cv', id: 'a/b' }, { slug: '', id: 'porto' }];
    expect(readBackup(file({ shortLinks })).shortLinks).toEqual(shortLinks);
  });
});

describe('the contents of a backup file', () => {
  const items = (count: number) => Array.from({ length: count }, (_, i) => ({ id: `${i}` }));

  it('are counted for the question before restoring', () => {
    const file = {
      projects: items(10),
      certificates: items(17),
      testimonials: items(1),
      experiences: items(2),
      blogs: items(3),
      techSkills: items(26),
      shortLinks: items(4),
      profile: { name: 'Nara' },
      stats: { completedProjects: '10' },
    };
    expect(backupContents(readBackup(JSON.stringify(file)))).toEqual([
      '10 proyek',
      '17 sertifikat',
      '2 riwayat',
      '26 tech skill',
      '3 artikel blog',
      '1 testimoni',
      '4 short link',
      'profil dan angka statistik',
    ]);
  });

  it.each([
    [{}, []],
    [{ projects: items(1) }, ['1 proyek']],
    [{ profile: {} }, ['profil']],
    [{ stats: {} }, ['angka statistik']],
  ])('leave out what the file does not have: %j', (file, contents) => {
    expect(backupContents(readBackup(JSON.stringify({ projects: [], certificates: [], ...file })))).toEqual(contents);
  });
});

describe('restoring a backup', () => {
  it('brings back everything that was lost, in one go', async () => {
    const file = await backUp();
    toasts.length = 0;
    database.documents = {};
    await openAdmin().restoreData(readBackup(file));
    // Only the PDF of the CV was not in the file, so there is nothing to link to.
    const restored = { ...PORTFOLIO, [PROFILE]: { ...PORTFOLIO[PROFILE], ...NO_CV } };
    expect(database).toMatchObject({ documents: restored, writes: 1, refreshes: 1 });
    expect(toasts).toEqual([]);
  });

  it('puts back what was changed and leaves what came after', async () => {
    const file = await backUp();
    Object.assign(database.documents, {
      'projects/kasir': { titleId: 'Salah tulis' },
      'projects/baru': { titleId: 'Baru' },
      [PROFILE]: { ...PORTFOLIO[PROFILE], aboutMeId: 'Salah tulis', totalProjectsCompleted: 99 },
    });
    await openAdmin().restoreData(readBackup(file));
    expect(database.documents).toMatchObject({ ...PORTFOLIO, 'projects/baru': { titleId: 'Baru' } });
  });

  it('keeps the CV there is now, because its PDF is not in the file', async () => {
    const file = await backUp();
    const cv = { cvUrl: 'https://example.com/cv-baru.pdf', cvFileName: 'CV baru.pdf', cvUpdatedAt: '2026-12-20T00:00:00.000Z', cvStoragePath: '' };
    Object.assign(database.documents[PROFILE], cv);
    await openAdmin().restoreData(readBackup(file));
    expect(database.documents[PROFILE]).toMatchObject(cv);
  });

  it('does not bring back the link to a PDF that was deleted', async () => {
    const file = await backUp();
    Object.assign(database.documents[PROFILE], NO_CV);
    await openAdmin().restoreData(readBackup(file));
    expect(database.documents[PROFILE]).toMatchObject(NO_CV);
  });

  it('takes a CV that is somewhere else from the file when there is none now', async () => {
    const cv = { cvUrl: 'https://example.com/cv.pdf', cvFileName: 'CV.pdf', cvUpdatedAt: '2026-12-01T00:00:00.000Z', cvStoragePath: '' };
    Object.assign(database.documents[PROFILE], cv);
    const file = await backUp();
    Object.assign(database.documents[PROFILE], NO_CV);
    await openAdmin().restoreData(readBackup(file));
    expect(database.documents[PROFILE]).toMatchObject(cv);
  });

  it('puts a short link back under its slug', async () => {
    database.documents = {};
    const shortLinks = [{ slug: 'cv', id: '17' }, { slug: '', id: 'porto' }];
    await openAdmin().restoreData(readBackup(JSON.stringify({ projects: [], certificates: [], shortLinks })));
    expect(Object.keys(database.documents)).toEqual(['shortLinks/cv', 'shortLinks/porto']);
  });

  it('leaves the profile alone when the file has none', async () => {
    await openAdmin().restoreData(readBackup('{"projects":[{"id":"kasir","titleId":"Dari cadangan"}],"certificates":[]}'));
    expect(database.documents['projects/kasir'].titleId).toBe('Dari cadangan');
    expect(database.documents[PROFILE]).toEqual(PORTFOLIO[PROFILE]);
  });

  it('keeps what an older profile does not have yet', async () => {
    await openAdmin().restoreData(readBackup('{"projects":[],"certificates":[],"profile":{"aboutMeId":"Dari cadangan"}}'));
    expect(database.documents[PROFILE]).toMatchObject({ ...PORTFOLIO[PROFILE], aboutMeId: 'Dari cadangan' });
  });

  it.each([
    ['the server refuses', { refusal: 'Missing or insufficient permissions.' }, /Missing or insufficient permissions/],
    ['there is no connection', { online: false }, /tidak bisa dihubungi/],
    ['the profile of now could not be read', { unread: { [PROFILE]: 'failed' } }, /belum terbaca/],
  ])('changes nothing and says why when %s', async (_, trouble, why) => {
    const file = await backUp();
    toasts.length = 0;
    database.documents['projects/kasir'].titleId = 'Yang sekarang';
    const now = structuredClone(database.documents);
    Object.assign(database, trouble);
    await expect(openAdmin().restoreData(readBackup(file))).rejects.toThrow(why);
    expect(database.documents).toEqual(now);
    expect(toasts).toEqual([]);
  });
});
