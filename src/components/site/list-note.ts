"use client";

import { useT } from '@/components/site/ui';
import { useProjectStore } from '@/stores/ProjectStore';

const NOTES = {
  certificates: {
    loading: ['Memuat sertifikat...', 'Loading certificates...'],
    failed: [
      'Sertifikat gagal dimuat. Coba muat ulang halaman ini.',
      'The certificates could not be loaded. Try reloading this page.',
    ],
    empty: ['Belum ada sertifikat.', 'No certificates yet.'],
  },
  journey: {
    loading: ['Memuat riwayat...', 'Loading entries...'],
    failed: [
      'Riwayat gagal dimuat. Coba muat ulang halaman ini.',
      'The entries could not be loaded. Try reloading this page.',
    ],
    empty: ['Belum ada riwayat.', 'No entries yet.'],
  },
} as const;

/** What a section says in place of an empty list: still loading, failed, or nothing saved yet. */
export function useListNote(list: keyof typeof NOTES): string {
  const t = useT();
  const { isLoading, error } = useProjectStore();
  const [id, en] = NOTES[list][isLoading ? 'loading' : error ? 'failed' : 'empty'];
  return t(id, en);
}
