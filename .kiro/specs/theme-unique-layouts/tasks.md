# Implementation Plan: Theme-Unique Layouts & Signature Experiences

## Overview

Rencana implementasi ini memecah perancangan **8 tata letak dan pengalaman unik per tema** menjadi langkah-langkah pengerjaan terstruktur. Setiap fase dirancang bertahap agar tidak merusak kode yang sudah stabil, mempertahankan skor performa Lighthouse 100, menjaga CLS tetap 0.000, serta memastikan kompabilitas bilingual ID/EN pada seluruh komponen.

---

## Tasks

- [x] 1. Foundation: Theme Layout Engine & Type System
  - [x] 1.1 Buat hook `src/hooks/use-theme-layout.ts` untuk memetakan tema aktif ke arketipe layout keluarga:
    - Return `layoutFamily`: `'terminal'` | `'editorial'` | `'spatial'` | `'journal'` | `'coastal'` | `'palace'` | `'scroll'` | `'cabin'`
    - Return utility helper classes untuk border styling, card radius, dan container aspect ratio
    - _Requirements: 1.1, 1.2_
  - [x] 1.2 Buat barrel export tipe data varian di `src/types/theme-layout.ts`:
    - Definisikan tipe untuk `HeroVariantProps`, `BentoVariantProps`, `ProjectCardArchetypeProps`, `TimelineVariantProps`
    - _Requirements: 1.1_
  - [x] 1.3 Pastikan zero-CLS container wrapper pada section utama di `src/app/page.tsx`
    - Kunci reserved min-height per breakpoint agar transisi antar tema tidak memicu pergeseran visual
    - _Requirements: 1.5, 10.4_

- [x] 2. Hero Section: 8 Signature Hero Layouts (`Hero.tsx`)
  - [x] 2.1 Refactor Hero framing container agar mengadaptasi layout berdasarkan `layoutFamily`:
    - **Dark**: Split Terminal HUD dengan live telemetry box (uptime, branch, code snippet) di kolom kanan
    - **Light**: Asymmetric Swiss Editorial layout dengan tipografi display raksasa dan hairline divider
    - **Liquid**: Spatial VisionOS frosted floating panel dengan specular highlight dan Dynamic Island pill
    - **Catppuccin**: Two-Page Open Journal / Sketchbook dengan polaroid framing miring bertempel washi tape
    - **Sunset**: Panoramic Horizon Split dengan siluet pohon palem dan floating surfboard deck
    - **Ramadan**: Ornate Moorish Mihrab Arch framing dengan lentera gantung berkilau emas
    - **Imlek**: Imperial Silk Scroll framing dengan tongkat gulungan kayu dan rumbai simpul sutra
    - **Natal**: Frosted Windowpane framing dengan kehangatan pendar perapian dan ornamen pinus
    - _Requirements: 2.1, 3.1, 4.1, 5.1, 6.1, 7.1, 8.1, 9.1_
  - [x] 2.2 Sinkronisasi typewriter dan tombol CTA adaptif per tema (font mono di dark, serif di catppuccin, sans di light, pill di liquid)
    - _Requirements: 10.1, 10.2_

- [x] 3. About Me Section: 8 Distinct Bento & Narrative Layouts (`About.tsx`)
  - [x] 3.1 Varian Blueprint Skematik untuk `dark` (border glowing cyan/emerald, microchip corners)
    - _Requirements: 2.2_
  - [x] 3.2 Varian Swiss Numbered Catalogue untuk `light` (`01 / IDENTITY`, `02 / PHILOSOPHY`, `03 / CRAFT`)
    - _Requirements: 3.2_
  - [x] 3.3 Varian Apple Bento Box untuk `liquid` (`rounded-[2.5rem]`, fluid 3D mouse tilt, specular sheen)
    - _Requirements: 4.2_
  - [x] 3.4 Varian Scrapbook Journal untuk `catppuccin` (kartu polaroid miring tipis `-rotate-1`, cap pos stempel vintage)
    - _Requirements: 5.2_
  - [x] 3.5 Varian Fluid Wave Bento untuk `sunset` (kurva pembatas ombak dinamis dan kartu berbentuk batu pantai lonjong)
    - _Requirements: 6.2_
  - [x] 3.6 Varian Diwan Majlis untuk `ramadan` (ornamen sudut bintang segi delapan emas di atas kain beludru hijau)
    - _Requirements: 7.2_
  - [x] 3.7 Varian Paper-Cut Gallery untuk `imlek` (ukiran tepi kertas merah khas perayaan dan stempel segel lilin merah)
    - _Requirements: 8.2_
  - [x] 3.8 Varian Cabin Mantelpiece untuk `natal` (kartu kotak kado berpita sutra dan rak kayu cemara rustic)
    - _Requirements: 9.2_

- [x] 4. Projects Showcase: 8 Card Archetypes (`Portfolio.tsx`)
  - [x] 4.1 Buat arketipe kartu proyek Terminal Window untuk `dark` (`~/projects/[slug].tsx` tab header, compile button)
    - _Requirements: 2.3_
  - [x] 4.2 Buat arketipe kartu proyek 16:9 Editorial Showcase untuk `light` (foto luas dengan metadata tabular minimalis)
    - _Requirements: 3.3_
  - [x] 4.3 Buat arketipe kartu proyek 3D Spatial Glass untuk `liquid` (tebal kaca frosted, tombol kapsul tembus pandang)
    - _Requirements: 4.3_
  - [x] 4.4 Buat arketipe kartu proyek Artisan Recipe Card untuk `catppuccin` (tampilan kartu resep kopi dengan jahitan tepi benang)
    - _Requirements: 5.3_
  - [x] 4.5 Buat arketipe kartu proyek Horizon Roll untuk `sunset` (kartu horizontal memanjang yang mengalun saat di-hover)
    - _Requirements: 6.3_
  - [x] 4.6 Buat arketipe kartu proyek Palace Window untuk `ramadan` (bingkai jendela kisi-kisi geometris istana emas)
    - _Requirements: 7.3_
  - [x] 4.7 Buat arketipe kartu proyek Hongbao Pocket untuk `imlek` (amplop merah dengan border foil emas timbul)
    - _Requirements: 8.3_
  - [x] 4.8 Buat arketipe kartu proyek Frosted Cabin Box untuk `natal` (kristal es berembun pada sudut kartu yang berpendar)
    - _Requirements: 9.3_

- [x] 5. Experience Timeline: 8 Signature Journey Styles (`Timeline.tsx`)
  - [x] 5.0 Refactor struktur dasar Timeline ke tata letak **Central Alternating Spine (Zig-Zag Kiri-Kanan)** sesuai referensi desain:
    - Pill tag kategori terpusat (`Career Path`), judul tebal tegas (`Garis Waktu Karir`), dan decorative accent underline bar
    - Sumbu garis vertikal tengah (`left-1/2 -translate-x-1/2` di desktop) dengan penanda node lingkaran konsentris berpendar lembut
    - Kartu berderet zig-zag berselingan (kiri - kanan) dengan tag tahun pill lembut (`2025-NOW`), tipografi peran tegas, dan sudut lengkung halus `rounded-2xl`
    - Responsif mobile: otomatis berpindah ke layout rapi satu sisi pada layar kecil (<768px)
    - _Requirements: 1.1, 4.4, 10.2_
  - [x] 5.1 Varian Git Commit Graph untuk `dark` (node commit bercabang, commit hashes `a1b2c3d`, tag branch `main`)
    - _Requirements: 2.4_
  - [x] 5.2 Varian Horizontal Resume Index untuk `light` (baris angka tahun monokrom dengan garis penunjuk tipis rapi)
    - _Requirements: 3.4_
  - [x] 5.3 Varian iOS Notification Center Cards untuk `liquid` (balon info bertumpuk dengan efek pegas elastis)
    - _Requirements: 4.4_
  - [x] 5.4 Varian Vintage Bookmark Ribbon untuk `catppuccin` (pita pembatas buku gantung dengan label kertas cokelat bertali)
    - _Requirements: 5.4_
  - [x] 5.5 Varian Tide-Line Coastal Tracker untuk `sunset` (garis pasang surut air laut dengan gradien matahari terbit ke terbenam)
    - _Requirements: 6.4_
  - [x] 5.6 Varian Crescent Orbit Path untuk `ramadan` (garis bulan sabit dan bintang emas sebagai penanda waktu)
    - _Requirements: 7.4_
  - [x] 5.7 Varian Auspicious Cloud Ribbon untuk `imlek` (pita awan keberuntungan tradisional dengan lentera merah menyala)
    - _Requirements: 8.4_
  - [x] 5.8 Varian Snowy Pine Trail untuk `natal` (jejak langkah bersalju di antara pohon cemara dan lonceng natal)
    - _Requirements: 9.4_

- [x] 6. Tech Stack Visualizer: 8 Distinct Presentations (`TechStack.tsx`)
  - [x] 6.1 Blok memori heksadesimal telemetry untuk `dark`
    - _Requirements: 2.5_
  - [x] 6.2 Tipografi monokrom Swiss minimalis dengan instant invert untuk `light`
    - _Requirements: 3.5_
  - [x] 6.3 App Store squircle icon grid dengan efek 3D pop untuk `liquid`
    - _Requirements: 4.5_
  - [x] 6.4 Coaster tatakan cangkir & cap stempel kayu untuk `catppuccin`
    - _Requirements: 5.5_
  - [x] 6.5 Batu kerikil pantai bulat (*beach pebble pills*) untuk `sunset`
    - _Requirements: 6.5_
  - [x] 6.6 Mozaik ubin geometris zellij bintang emas untuk `ramadan`
    - _Requirements: 7.5_
  - [x] 6.7 Koin kaisar emas oriental dengan ukiran aksara untuk `imlek`
    - _Requirements: 8.5_
  - [x] 6.8 Bola ornamen kristal es berkilau perak untuk `natal`
    - _Requirements: 9.5_

- [x] 7. Testing, Auditing & Quality Verification
  - [x] 7.1 Lakukan uji kontras warna WCAG 2.1 AA di seluruh 8 varian tema
    - _Requirements: 10.1_
  - [x] 7.2 Uji responsivitas viewport dari 360px (mobile) hingga 2560px (ultra-wide desktop)
    - _Requirements: 10.2_
  - [x] 7.3 Verifikasi `prefers-reduced-motion` untuk aksesibilitas pengguna
    - _Requirements: 10.3_
  - [x] 7.4 Jalankan `npm run typecheck` dan validasi build Next.js
    - _Requirements: 1.1, 10.4_
  - [x] 7.5 Catat dokumentasi pembaruan di `AGENTS.md`
