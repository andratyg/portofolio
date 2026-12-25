# Rencana: Meja Nara Diperbagus + 5 Tema Tambahan

Diputuskan pemilik pada 11 Desember 2026.

## Keputusan pemilik

- **Tema utama**: Meja Nara tetap jadi tampilan pertama setiap pengunjung baru.
- **Tema tambahan** (5): Meja Nara malam, Kamar gelap foto, Arkade piksel, Rak kaset & vinyl, dan satu tema pemandangan (senja di pantai, kafe, atau sejenisnya; adegannya dipilih saat fase itu).
- **Kedalaman**: tata letak beda total per tema, bukan sekadar ganti warna.
- **Pemilih**: tombol di navbar, pilihan diingat.
- **Yang diperbagus di Meja Nara**: detail dan kerapian visual, seksi di bawah hero, tampilan HP, kelancaran dan kecepatan.

## Pelajaran dari sistem tema lama (dihapus 29 November 2026)

Sistem 10 tema lama gagal karena: semua tema dimuat di satu bundel, tema dipilih di browser sehingga halaman berkedip dari tema bawaan ke tema pilihan, tiap seksi berisi `switch (theme)` raksasa, dan klaim/ornamen dibuat per tema tanpa isi asli. Rencana ini menghindari keempatnya.

## Arsitektur

1. **Tiap tema satu folder**: `src/themes/<id>/` berisi beranda tema itu (hero dan seksi sendiri) dan token warnanya. Seksi bersama tidak berisi `switch` tema.
2. **Data bersama**: semua tema membaca `ProjectStore` yang sama (profil, proyek, sertifikat, riwayat, kontak). Isi tetap dari admin, aturan jujur tetap berlaku di semua tema.
3. **Tanpa kedipan, ISR tetap jalan**: pilihan disimpan di cookie `nara-tema`. Middleware menulis ulang `/` ke `/tema/<id>` (halaman statis per tema, `revalidate` sama). Server langsung mengirim HTML tema yang benar, dan bundel tema lain tidak pernah diunduh. URL di browser tetap `/`. Canonical semua varian tetap `/`.
4. **Halaman lain** (`/projects/[slug]`, `/blog`, `/certificates`, dll.) tetap satu tata letak, tapi memakai token warna dan huruf tema aktif lewat `data-tema` di `<html>` dari cookie yang sama. Kalau pemilik mau tata letak beda juga di halaman ini, itu fase terpisah.
5. **Pemilih tema** di navbar: daftar 6 tema dengan pratinjau kecil, mengganti cookie lalu memuat ulang beranda.

## Cara kerjanya sekarang (fase 2)

- `src/themes/registry.ts`: daftar 6 tema dengan nama ID/EN dan tanda `ready`. Hanya tema yang `ready` yang ditawarkan dan dilayani; id lain dianggap Meja Nara. Fungsi `routeForTheme` menentukan apa yang dilakukan middleware dan diuji di `src/__tests__/themes.test.ts`.
- `src/middleware.ts`: `/` dengan cookie `nara-tema` berisi tema siap selain `meja` ditulis ulang ke `/tema/<id>`. Membuka `/tema/<id>` langsung (misalnya dari tautan yang dibagikan) menyimpan tema itu bila siap, lalu dialihkan ke `/`, jadi halaman tema tidak pernah tampil sebagai salinan kedua beranda.
- `src/app/tema/<id>/page.tsx`: satu berkas halaman statis ISR per tema siap (canonical `/`). Data dan JSON-LD beranda diambil dari `src/lib/home-data.ts`, dipakai bersama `/` lewat `src/themes/home-page.tsx`.
- Tiap berkas halaman hanya mengimpor `Home` temanya sendiri dan meneruskannya ke `ThemeHomePage`. Jangan mengimpor `Home` lain di berkas server yang sama, termasuk lewat `next/dynamic`: Next.js menyuruh pengunjung mengunduh semua komponen klien yang diimpor berkas server sebuah halaman, jadi satu daftar tema bersama membuat semua orang mengunduh three.js. Aturan ini dijaga tes di `src/__tests__/themes.test.ts`.
- Skrip di `<head>` layout mengisi `data-tema` di `<html>` dari cookie sebelum cat pertama, untuk token halaman lain nanti.
- Pemilih (`src/components/site/theme-picker.tsx`) baru dimuat navbar saat ada dua tema siap atau lebih, sebagai chunk sendiri. Memilih tema menyimpan cookie setahun lalu memuat ulang halaman.
- Menambah tema: buat `src/themes/<id>/Home.tsx` dan `src/app/tema/<id>/page.tsx`, lalu ubah `ready` jadi `true`.

Beranda `/` dikirim dengan `Cache-Control: private, no-cache, must-revalidate` dari middleware. Tanpa itu browser bisa memakai beranda tema lama setelah tautan `/tema/<id>` mengganti cookie (ditemukan di fase 6: cookie sudah `malam`, tampilan masih kaset sampai dimuat ulang). Cache server tetap per jalur hasil rewrite (`/tema/<id>`).

Catatan: sebelum fase ini `middleware.ts` ada di akar proyek, padahal aplikasi memakai folder `src`, sehingga Next.js tidak pernah menjalankannya (cabang `/en` dan pengalihan `/id` tidak pernah aktif). File dipindah ke `src/middleware.ts`; cabang `/en` dibuang karena bahasa adalah pengaturan pengunjung, bukan URL, dan tidak ada rute `/en`.

## Urutan kerja

| Fase | Isi | Selesai bila |
|---|---|---|
| 1 (putaran pertama selesai) | Audit Meja Nara di browser (desktop, 375px, performa), lalu perbaikan: visual, seksi bawah, HP, kecepatan | tiap temuan diperbaiki atau dicatat alasannya, LCP/CLS/INP diukur sebelum dan sesudah |
| 2 (selesai) | Kerangka tema: folder `src/themes`, cookie, rewrite middleware, `/tema/<id>`, pemilih di navbar, Meja Nara dipindah jadi tema pertama | beranda identik dengan sebelum fase ini, ganti tema tanpa kedipan, build tetap 23+ halaman statis |
| 3 (selesai, dibangun ulang) | Kamar malam | versi pertama hanya Meja Nara bertoken gelap, jadi dibangun ulang dengan tata letak sendiri: tur kamar dengan senter, rak karya, kalender, lemari sertifikat; dicek desktop dan 375px |
| 4 (selesai, dibuat di sesi lain sebagai "Ruang gelap") | Kamar gelap foto, id `kamar-gelap`, file di `src/themes/kamar-gelap/` | versi pertamanya memakai `localStorage`; dipindah ke kerangka cookie, pengunjung lama dipindah sekali oleh skrip `<head>` |
| 5 | Arkade piksel (gaya orisinal, bukan tiruan game tertentu) | |
| 6 (selesai) | Rak kaset & vinyl, id `kaset`, file di `src/themes/kaset/` | pemutar piringan memutar lagu favorit dari admin (Spotify baru dimuat setelah ditekan), peti album, sampul belakang sisi A/B, rak kaset; dicek desktop dan 375px |
| 7 | Tema pemandangan (adegan dipilih pemilik di awal fase) | |

Tiap tema baru diawali satu bagian baru di `DESIGN.md` (identitas, token dengan kontras terukur, tipografi, gerak dan tujuannya) sebelum kode ditulis, dan ditutup dengan typecheck, lint, test, build, dan cek browser desktop + 375px.
