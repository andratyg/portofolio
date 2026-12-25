import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PROFILE } from '@/lib/types';

const { database } = vi.hoisted(() => ({ database: { profile: {} as Record<string, unknown> } }));

vi.mock('@/firebase', () => ({
  useFirestore: () => ({}),
  useUser: () => ({ user: { uid: 'nara' } }),
  useCollection: () => ({ data: [], isLoading: false }),
  useDoc: (path: string | null) => ({
    data: path === 'portfolioOwner/profile' ? database.profile : path === 'admins/nara' ? {} : null,
    isLoading: false,
  }),
}));

vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));

vi.mock('firebase/firestore', () => ({
  doc: (_db: unknown, ...path: string[]) => path.join('/'),
  setDoc: async (path: string, data: Record<string, unknown>) => {
    if (path === 'portfolioOwner/profile') Object.assign(database.profile, data);
  },
}));

vi.mock('@/app/actions/revalidate', () => ({ revalidatePortfolio: async () => ({ success: true }) }));
vi.mock('@/lib/admin-id-token', () => ({ adminIdToken: async () => 'token' }));

import { ProjectStoreProvider, useProjectStore } from '@/stores/ProjectStore';

vi.stubGlobal('window', { location: { pathname: '/admin' } });
afterAll(() => vi.unstubAllGlobals());

/** What the dashboard has in hand after opening it. */
function openDashboard() {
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

beforeEach(() => {
  database.profile = { name: 'Nara Andra Tyaga', highlight1LabelId: 'Edukasi', highlight4LabelId: 'Gaya Kerja', highlight4ValueId: 'Rapi' };
});

describe('the facts in the dashboard', () => {
  it('are saved as typed and come back the same', async () => {
    const { profile, stats, updateProfileAndStats } = openDashboard();
    await updateProfileAndStats({ ...profile, highlight1LabelId: 'Sekolah', highlight1ValueId: 'SMK Wikrama Bogor' }, stats);
    expect(openDashboard().profile).toMatchObject({ highlight1LabelId: 'Sekolah', highlight1ValueId: 'SMK Wikrama Bogor' });
  });

  it('can be cleared, instead of getting the default text back', async () => {
    const { profile, stats, updateProfileAndStats } = openDashboard();
    const cleared = { highlight4LabelId: '', highlight4LabelEn: '', highlight4ValueId: '', highlight4ValueEn: '' };
    await updateProfileAndStats({ ...profile, ...cleared }, stats);
    expect(database.profile).toMatchObject(cleared);
    expect(openDashboard().profile).toMatchObject(cleared);
  });

  it('start with the default text when they were never saved', () => {
    expect(openDashboard().profile.highlight2ValueId).toBe(DEFAULT_PROFILE.highlight2ValueId);
  });
});
