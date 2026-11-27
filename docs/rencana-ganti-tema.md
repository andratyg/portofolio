# Rencana Ganti Tema (semua tema)

Status: **draf, menunggu keputusan pemilik**. Dibuat 27 November 2026.
Antislop: mode during. Arah desain di bagian 6 adalah usulan agen. Arah buatan agen cenderung jatuh ke selera AI default, jadi bagian itu baru final setelah pemilik menyetujui atau menggantinya dengan referensi sendiri (R-37).

---

## 1. Kenapa semua tema perlu diganti

| Masalah | Bukti | Aturan |
|---|---|---|
| Tema jadi kostum dunia fiksi, bukan tentang pemilik | kuil Jepang (dark), kapal layar (light), pondok salju (natal), istana (ramadan), map rahasia (dossier). Teksnya ikut berkostum: "FROST CRAFT", "Expedition Benchmarks", "Coastline Milestones" | R-20, R-31 |
| Meniru produk atau situs lain | dark = video KAMUI, light = video ORIGIN, bogor = tirai "Nature.", dossier = portofolio boatmie.vercel.app ("100% parity" di log AGENTS.md), liquid = Apple VisionOS | R-30 |
| Tidak bisa dirawat dan diverifikasi | 10 tema, 73 komponen arketipe (±10.100 baris), 8 file dekorasi kanvas (±2.500 baris), kode dossier dan layout mati (±4.400 baris), `globals.css` 2.159 baris, ratusan cabang `currentTheme ===` (Navbar 125, Portfolio 62, TechStack 45, Footer 39). Contoh nyata: Tech Stack di tema light crash dan tidak ada yang sadar | R-34 |
| Tema musiman aktif sendiri berdasarkan bulan | `ThemeContext.tsx` dan skrip inline di `layout.tsx`: Desember → natal, Januari-Februari → imlek, Maret-April → ramadan. Mulai 1 Desember 2026 semua pengunjung mode otomatis melihat tema Natal. Ramadan 2027 diperkirakan sekitar 8 Februari sampai 9 Maret, jadi tebakan Maret-April meleset | R-34 |
| Warna ditulis langsung (hex) di komponen seksi | contoh `bg-[#0e0a1a]`, `text-[#9eb2a4]` di hampir semua seksi, melanggar aturan token di AGENTS.md | AGENTS.md aturan 5 |
| Gambar generik dan aset sampah | ilustrasi kapal layar dan kuil tidak berhubungan dengan pemilik; ±4 MB gambar uji tak terpakai di `public/media/themes` (`bogor-hero.webp` dan 6 file `tugu_*`, salah satunya dari Wikimedia) | R-22, R-23 |
| Aturan proyek sendiri mendorong slop | AGENTS.md aturan 5 mewajibkan "glassmorphism multi-lapisan"; `REDESIGN_PROMPT.md` dan `.kiro/specs/theme-unique-layouts` menyuruh tiap tema punya layout sendiri | R-31 |

## 2. Konten nyata yang harus jadi pusat desain

Data Firestore per 27 November 2026:

- **4 proyek**: FINGO (Financial Goals), Student Workspace Pro, Dampak IPTEK Masa Kolonial Belanda, Portofolio Pribadi.
- **16 sertifikat**: Dicoding, Dicoding x DBS Foundation, RevoU, Google Developer Groups, USG Education, Pemerintah Daerah Kota Bogor, dan lainnya.
- **2 riwayat**: SMPN 1 Cigombong, SMK Wikrama Bogor.
- **4 skill**: GitHub, Vercel, PHP, JavaScript (persen hasil penilaian diri).
- **0 blog, 0 testimoni**. Belum ada foto profil asli dan belum ada CV.

Catatan: statistik yang diisi di admin (8 proyek, 20 teknologi) tidak cocok dengan data di atas (4 proyek, 4 skill).

## 3. Prinsip baru

1. **Satu layout untuk semua tema.** Tema hanya mengganti kulit: token warna, pasangan huruf, tekstur, satu motif, dan dosis animasi. Isi, urutan seksi, dan teks sama di semua tema.
2. **Tidak ada teks khusus tema.** Judul seksi dan label ditulis sekali dalam ID dan EN.
3. **Semua warna lewat token CSS** di `globals.css` (`--background`, `--foreground`, `--primary`, dan seterusnya). Komponen seksi tidak boleh berisi hex atau cabang `currentTheme ===`.
4. **Gambar hanya dari karya pemilik** (screenshot proyek) atau foto yang pemilik berikan. Tidak ada gambar buatan AI (R-23).
5. **Design Read (usulan):** portofolio siswa SMK / web developer junior untuk perekrut magang, guru, dan klien kecil; gaya editorial tenang dengan identitas Bogor; dial **ENERGY 2 / RHYTHM 2 / MOTION 1**. Lebih rendah dari `DESIGN.md` sekarang (3/3/2) karena kontennya sedikit (4 proyek) dan pembacanya ingin cepat menemukan karya; energi tinggi dengan konten sedikit berubah jadi dekorasi.

## 4. Keputusan utama: jumlah tema

### Opsi A (rekomendasi): 3 tema + aksen musiman

| Tema sekarang | Nasib | Alasan |
|---|---|---|
| `light` | dipertahankan, didesain ulang | mode terang standar untuk membaca |
| `dark` | dipertahankan, jadi versi gelap dari desain yang sama | preferensi pengguna dan membaca malam (R-21), bukan dunia lain |
| `bogor` | dipertahankan sebagai tema identitas | satu-satunya tema yang terkait dengan pemilik (Kota Hujan, Kebun Raya, Gunung Salak) |
| `ramadan`, `imlek`, `natal` | diubah jadi aksen musiman | ganti warna aksen + ucapan satu baris di atas tema aktif, tanggal akurat per tahun, bisa dimatikan dari admin, tanpa kanvas salju atau lentera |
| `catppuccin`, `sunset`, `liquid` | dihapus | tidak ada hubungan dengan pemilik; `liquid` meniru Apple |
| `dossier` (+ rute `/dossier`) | dihapus | meniru portofolio orang lain |

Pengunjung yang tersimpan di tema yang dihapus otomatis dialihkan ke `light` atau `dark` sesuai preferensi sistem.

### Opsi B: tetap 10 tema

Semua 10 tetap ada, tapi jadi kulit di atas layout yang sama. Akibatnya: 10 palet dan 10 motif harus didesain dan diverifikasi (kontras, mobile, keyboard) satu per satu, kira-kira tiga kali kerja Opsi A. `dossier` dan `liquid` tetap butuh konsep baru karena konsepnya tiruan. Risiko terbesarnya: hasil akhirnya cuma 10 warna dari hal yang sama.

## 5. Layout bersama (semua tema)

Urutan mengikuti cerita yang dicari perekrut: siapa kamu, apa yang sudah kamu buat, bukti belajar, cara menghubungi.

| Seksi | Sekarang | Rencana |
|---|---|---|
| Hero | eyebrow pil, typewriter peran, ilustrasi AI | nama, peran jujur ("Siswa PPLG SMK Wikrama Bogor · Web Developer"), status terbuka magang, lokasi, 2 tombol (Lihat proyek, Hubungi). Screenshot FINGO langsung terlihat |
| Proyek | urutan ke-5, carousel menyembunyikan 3 dari 4 proyek | naik ke urutan ke-2; keempat proyek tampil sekaligus: FINGO besar, tiga lainnya berupa daftar dengan screenshot, masalah yang diselesaikan, stack, tautan |
| Tentang + Perjalanan | dua seksi terpisah, garis waktu cuma 2 entri | digabung: bio singkat + garis waktu SMPN 1 Cigombong → SMK Wikrama |
| Skill | kartu dengan persen penilaian diri (GitHub 90%, Vercel 90%) | daftar teknologi yang diambil dari data proyek ("dipakai di FINGO, Student Workspace Pro"), tanpa persen |
| Statistik | angka manual yang tidak cocok dengan data | dihapus, atau dihitung otomatis dari data |
| Sertifikat | grid kartu gambar besar + badge "Verified" | daftar ringkas per penerbit (16 sertifikat), tahun, tautan; 2-3 sorotan pilihan pemilik |
| Testimoni | kosong, sudah tersembunyi | tetap tersembunyi sampai ada testimoni asli |
| Kontak | 10 varian per tema | satu form + email, WhatsApp, LinkedIn, GitHub |
| Navbar | 7 tautan + 5 tombol ikon, pemilih tema 10 opsi | tautan ke seksi yang ada, pemilih tema 3 opsi, tautan Blog disembunyikan selama belum ada artikel (R-24) |

Animasi scroll tiruan video (parallax berlapis, kartu berputar, tirai) dihapus. Lenis (smooth scroll) hanya dipertahankan kalau tidak mengganggu keyboard dan `prefers-reduced-motion`.

Fitur lain (Command Palette, terminal, guestbook, blog, admin) tidak diubah selain bagian temanya.

## 6. Arah tiap tema (draf usulan, perlu persetujuan)

**Warna aksen merek:** satu warna untuk semua tema supaya identitas konsisten. Usulan: hijau hutan (dari Kebun Raya dan Gunung Salak). Pemilik boleh menggantinya.

**Huruf:** dari 4 font (Plus Jakarta Sans, Outfit, Space Grotesk, Fraunces) menjadi 2.
- Plus Jakarta Sans untuk semua teks. Alasan: dibuat foundry Indonesia (Tokotype) untuk identitas kota Jakarta, dekat dengan konteks pemilik, dan nyaman dibaca.
- Fraunces hanya untuk judul di tema `bogor` (nuansa label botani).

| Tema | Kulit | Motif | Dial |
|---|---|---|---|
| `light` | latar kertas terang, teks tinta gelap, aksen hijau | tanpa ornamen; screenshot proyek jadi visual utama | ENERGY 2 |
| `dark` | versi gelap dari `light`: latar arang kehijauan, teks terang, aksen hijau lebih terang | sama dengan `light` | ENERGY 2 |
| `bogor` | latar hijau sangat gelap, judul Fraunces, foto Bogor milik pemilik di hero | metadata proyek ditulis seperti label spesimen Kebun Raya (nama, tanggal, stack, status) | ENERGY 3 |
| aksen musiman | hanya mengganti warna aksen + ucapan satu baris | Ramadan (perkiraan 8 Feb - 9 Mar 2027, cocokkan dengan kalender resmi), Imlek (sekitar 6 Feb 2027), Natal (20-31 Des) | tidak mengubah dial |

## 7. Tahapan kerja

### Fase 0: Persiapan
1. Commit semua perubahan yang belum di-commit (71 file, termasuk perbaikan nomor 1-4), lalu buat branch `redesign/tema`.
2. Sebelum 1 Desember: matikan pergantian otomatis ke tema musiman di `ThemeContext.tsx` dan skrip inline `layout.tsx`, sehingga mode otomatis hanya mengikuti terang/gelap sistem. Perubahan kecil, bisa langsung di `main`.
3. Pemilik memilih Opsi A atau B, warna aksen, dan mengirim 2-3 referensi visual (sebagai inspirasi, bukan untuk ditiru) serta foto (profil, Bogor) kalau ada.
4. Tulis ulang `DESIGN.md` sesuai arah yang disetujui; tandai `REDESIGN_PROMPT.md` dan `.kiro/specs/theme-unique-layouts` sebagai usang; ubah aturan 5 di AGENTS.md (hapus kewajiban glassmorphism).

### Fase 1: Fondasi token
1. Token semantik per tema di `globals.css`; hapus blok CSS tema yang tidak dipakai lagi.
2. Font menjadi 2.
3. `ThemeContext`: daftar tema baru + pemetaan id lama ke id baru (localStorage, `defaultTheme` di Firestore, skrip `layout.tsx`, `ThemeSync`).
4. Pemilih tema baru di Navbar; perbarui alias tema di `CommandPalette`, `DeveloperTerminal`, dan `ADMIN_THEMES_CATALOG`.

### Fase 2: Layout bersama (dikerjakan di tema `light`)
Urutan: Hero → Proyek → Tentang + Perjalanan → Skill → Sertifikat → Kontak → Footer → Navbar.
Setiap seksi: satu komponen, warna lewat token, teks lewat `useLanguage()`, dicek di browser sebelum lanjut. Komponen arketipe lama dihapus begitu penggantinya berjalan.
Batasan AGENTS.md tetap berlaku: data SSR, bfcache, Firebase Auth hanya di `/admin`, CLS 0, `loading="lazy"` dan `sizes` pada gambar.

### Fase 3: Kulit tema dan pembersihan
1. `dark`, lalu `bogor` (dengan motif), lalu aksen musiman (kalau dipilih).
2. Hapus kode dan aset yang tidak dipakai (lihat bagian 8).

### Fase 4: Teks (antislop-copywriting)
Hapus eyebrow, CTA generik ("Explore works"), dan klaim yang tidak bisa dibuktikan. ID dan EN dicek dua-duanya.

### Fase 5: Verifikasi (Delivery Gate)
`bun run typecheck`, `bun run lint`, `bun test`, `bun run build`; klik semua kontrol di tiap tema, di desktop dan mobile 375 px, keyboard saja, `prefers-reduced-motion`, cek kontras dengan `contrast-check.py`, tanpa error console; laporan PASS/FAIL per item; update log AGENTS.md.

## 8. Yang dihapus dan dipertahankan (Opsi A)

**Dipertahankan:** `ThemeContext` (disederhanakan), `ThemeSync` (siaran tema dari admin), `LanguageContext`, `ProjectStore`, `server-firebase`, admin, guestbook, blog, Command Palette.

**Dihapus** (sekitar 17 ribu baris, ditambah blok CSS):
- `src/components/theme-archetypes/**` (73 file)
- `src/components/themes/**` (8 file dekorasi kanvas)
- `src/components/dossier/**`, `src/app/dossier/`, seksi dossier (`AboutSection`, `SkillsSection`, `ProjectsSection`, `CertificatesSection`, `InterestsSection`, `ContactSection`), `src/data/dossierData.ts`, `src/types/dossier.ts`
- `src/components/layout/EditorialAtlasLayout.tsx` dan `WorkspaceLayout.tsx` (sudah tidak dipakai)
- `src/hooks/use-theme-layout.ts`, `src/types/theme-layout.ts`
- warna per tema di `ParticleCanvas`
- aset tak terpakai di `public/media/themes` (`bogor-hero.webp`, `tugu_*`), serta `dark-twilight-hero.webp` dan `light-coastal-hero.webp` setelah hero baru jadi

## 9. Risiko

- **Perubahan besar:** dikerjakan di branch, satu seksi per langkah, diverifikasi di setiap langkah.
- **Preferensi tema pengunjung lama:** dipetakan ke tema baru, tidak menimbulkan error.
- **Tidak ada tes visual otomatis:** verifikasi lewat browser di setiap fase.
- **Fitur admin yang terkait tema** (siaran tema, katalog) ikut diperbarui di Fase 1.

## 10. Keputusan yang dibutuhkan

| Kapan | Keputusan |
|---|---|
| Sekarang | Opsi A atau B; setuju mematikan tema musiman otomatis sebelum 1 Desember |
| Sebelum Fase 2 | warna aksen, 2-3 referensi visual, foto profil dan foto Bogor (kalau tidak ada: tanpa foto, tidak pakai gambar AI) |
| Sebelum Fase 3 | aksen musiman mana yang ditampilkan (atau tidak sama sekali); statistik dihapus atau dihitung otomatis |
