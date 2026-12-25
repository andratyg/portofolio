/** What Firestore only names with a code and an English sentence. */
const REASONS: Record<string, string> = {
  // The rules ask for a verified email, and a session only knows about it after signing in again.
  'permission-denied':
    'Akun ini belum boleh mengubah data. Kalau ada tombol Verifikasi Email di atas, verifikasi dulu. Lalu keluar dan masuk lagi.',
  unauthenticated: 'Sesi masuk sudah habis. Keluar dan masuk lagi, lalu coba sekali lagi.',
  unavailable: 'Database tidak bisa dihubungi. Periksa koneksi internet, lalu coba lagi.',
  'resource-exhausted': 'Kuota harian Firebase sudah habis. Coba lagi besok.',
};

/** Why a change was not saved, in words the owner of the site can act on. */
export function saveErrorText(error: unknown): string {
  const { code = '', message } = (error ?? {}) as { code?: string; message?: string };
  return REASONS[code] ?? (message || 'Terjadi kesalahan. Coba lagi.');
}
