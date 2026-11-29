# DESIGN.md: Arah Visual Portofolio

**Pemilik**: Nara Andra Tyaga, siswa PPLG SMK Wikrama Bogor, web developer.
**Stack**: Next.js 15 App Router, TypeScript, Tailwind CSS, Framer Motion.
**Status**: satu tema (light). Semua tema lain dihapus pada 29 November 2026 atas permintaan pemilik.

---

## Design Read

Reading this as: portofolio siswa developer untuk perekrut magang, guru, dan klien kecil, dalam gaya poster kota Bogor (angkot hijau, papan trayek kuning, garis tinta tebal), dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.

Referensi pemilik: eksis.io (garis hitam tebal, bayangan keras, stiker label miring) dan yusupsupriyadi.com (anotasi tulisan tangan, foto polaroid, teks yang terungkap saat di-scroll). Bahan itu dipakai ulang dengan identitas sendiri, bukan disalin (R-30).

## Identitas

- **Siapa**: siswa PPLG yang membangun aplikasi web nyata (FINGO, Student Workspace Pro). Bukti adalah karya dan sertifikat, bukan gelar.
- **Kepribadian**: jujur soal level, penasaran, rapi, sedikit jenaka.
- **Aturan jujur**: tidak menyebut "senior", tidak menampilkan angka yang tidak diisi pemilik, tidak menampilkan `impactStats` proyek (tidak ada sumbernya), tidak menampilkan skor yang tidak diukur.

## Motif identitas: angkot Bogor

Bogor dijuluki kota sejuta angkot, dan angkot hijau adalah pemandangan harian pemilik dari Cigombong ke Wikrama. Motif ini dipilih karena milik pemilik, bukan kostum.

- **Papan trayek**: label seksi ditulis seperti papan trayek angkot (nomor + rute), misalnya `01 · KARYA`.
- **Rute**: riwayat pendidikan digambar sebagai jalur angkot dengan halte. Angkot kecil berjalan mengikuti scroll.
- **Stiker**: label penting berupa stiker miring dengan garis tinta dan bayangan keras, seperti stiker di kaca angkot.
- **Tulisan tangan**: anotasi kecil (Caveat) untuk catatan pribadi, maksimal satu per seksi.

## Token

| Token | Nilai | Pemakaian | Kontras |
|---|---|---|---|
| `--paper` | `#f4efe2` | latar halaman | |
| `--card` | `#fffcf3` | kartu, form | |
| `--ink` | `#16150f` | teks, garis tinta, bayangan keras | 15.9:1 di paper |
| `--muted` | `#5c574a` | teks sekunder | 6.3:1 di paper |
| `--angkot` | `#0e7340` | aksen utama, latar seksi hijau | 5.2:1 di paper, putih di atasnya 5.9:1 |
| `--trayek` | `#ffcd2e` | stiker, sorotan, papan trayek | tinta di atasnya 12.2:1 |
| `--rem` | `#c8361f` | titik halte, status error | 4.6:1 di paper |

Dilarang: teks tinta di atas hijau (3.1:1) dan teks kuning kecil di atas hijau (4.0:1, hanya untuk judul besar).

Semua warna lewat token CSS. Komponen tidak boleh berisi hex.

## Tipografi

- **Display**: Bricolage Grotesque 800, rapat (`tracking -0.04em`), ukuran `clamp()`.
- **Teks**: Plus Jakarta Sans (huruf rancangan studio Indonesia, cocok dengan identitas).
- **Tangan**: Caveat, hanya untuk anotasi.

## Bentuk

- Garis tinta 2px (`--ink`) pada kartu, tombol, input.
- Bayangan keras `4px 4px 0 var(--ink)` tanpa blur. Saat ditekan bayangan hilang dan elemen turun 4px, terasa seperti tombol fisik.
- Radius kecil (8px kartu, 999px hanya untuk stiker bulat).
- Tekstur: titik halftone tipis (`.halftone`, tinta 8,5%) seperti kertas poster cetak. Di seksi hijau memakai titik putih (`.halftone-light`).
- Hero selalu setinggi satu layar supaya jalan dan angkot ikut terlihat di layar pertama.
- Tidak ada glassmorphism, glow, gradien dekoratif, atau blob (R-01, R-10, R-13). Satu-satunya gradien adalah pembagi keras dua warna di belakang pita miring.

## Gerak (MOTION 3) dan tujuannya

| Gerak | Tujuan |
|---|---|
| Stiker hero jatuh dan menempel bergantian saat halaman dibuka | memperkenalkan pemilik satu per satu, sekali saja |
| Kata kunci bio terisi warna saat di-scroll | memandu baca ke kata penting |
| Angkot berjalan di rute mengikuti scroll | menunjukkan urutan waktu riwayat |
| Kartu karya naik dan bayangannya bertambah saat hover | menandakan kartu bisa diklik |
| Tombol turun saat ditekan | umpan balik tekan |
| Angkot di hero bisa diklik: klakson "tin tin" (AudioFX, ikut tombol mute), angkot melompat maju, stiker ucapan muncul | satu momen main-main yang memperkuat motif |
| Stiker dan papan trayek bergoyang sedikit saat disentuh kursor | memberi kesan benda yang ditempel, mengundang interaksi |
| Pita trayek berjalan di antara seksi (berhenti saat di-hover) | memecah ritme yang berulang, mengulang isi asli seperti papan rute yang lewat |

Semua gerak dimatikan saat `prefers-reduced-motion` aktif. Hanya `transform` dan `opacity` yang dianimasikan.

## Aksesibilitas

- Kontras WCAG 2.2 AA (tabel token di atas).
- Fokus terlihat: garis 3px `--angkot` dengan jarak 3px.
- Target sentuh minimal 44x44px.
- Dwibahasa ID/EN lewat `useLanguage()`.
- Tidak ada em dash.
