# Design Document: Theme-Unique Layouts & Signature Experiences

## Overview

Dokumen desain ini merinci arsitektur teknis dan sistem visual untuk mewujudkan **8 tata letak unik (unique layouts)** pada setiap tema di portofolio Nara Andra Tyaga. Alih-alih menduplikasi seluruh kode halaman berkali-kali, arsitektur ini menggunakan **Adaptive Slot & Archetype Variant Pattern**, di mana setiap section inti mendelegasikan struktur visualnya ke varian tata letak yang sesuai dengan tema aktif.

---

## 🏛️ Arsitektur Desain (Design Architecture)

### 1. The Adaptive Variant Matrix

Setiap tema dipetakan ke sebuah **Layout Family**:

```mermaid
graph TD
    ThemeCtx[Theme Context] -->|Active Theme| LayoutEngine[Theme Layout Engine]
    LayoutEngine -->|dark| TerminalFamily[Terminal / HUD Family]
    LayoutEngine -->|light| SwissFamily[Swiss Editorial Family]
    LayoutEngine -->|liquid| SpatialFamily[Spatial VisionOS Family]
    LayoutEngine -->|catppuccin| JournalFamily[Warm Sketchbook Family]
    LayoutEngine -->|sunset| CoastalFamily[Coastal Horizon Family]
    LayoutEngine -->|ramadan| ArabesqueFamily[Moorish Palace Family]
    LayoutEngine -->|imlek| ScrollFamily[Imperial Scroll Family]
    LayoutEngine -->|natal| CabinFamily[Winter Cabin Family]
```

### 2. Komponen Inti yang Mengadaptasi Layout

| Section | Varian Unik per Tema |
| :--- | :--- |
| **Hero** | Framing foto unik (terminal telemetry / polaroid / arch / scroll / frosted squircle), orientasi CTA, typewriter styling |
| **About / Bento** | Susunan grid kartu (blueprint tech / Swiss catalogue / Apple Bento / open diary / flowing waves / palace diwan) |
| **Portfolio / Projects** | Arketipe kartu (terminal window / 16:9 editorial / 3D spatial glass / artisan recipe / horizon card / angpao / gift box) |
| **Experience / Timeline** | Struktur Central Alternating Spine (Zig-Zag kiri-kanan bergantian ala Career Path reference) dengan varian tema (Git commit tree / horizontal resume / iOS spatial notifications / bookmark ribbon / tide line / crescent / pine trail) |
| **Tech Stack** | Visualizer teknologi (memory bytes / minimal type / App Store squircle / coffee stamp / beach pebble / mosaic tile / lucky coin / snowflake) |

> 📌 **Design Benchmark — Timeline Section:**
> Mengadopsi struktur *Central Alternating Spine (Zig-Zag)* dari referensi pengguna:
> 1. Header terpusat dengan tag pill kategori (`Career Path`), judul tebal tegas (`Garis Waktu Karir`), dan decorative accent underline bar.
> 2. Sumbu vertikal tengah dengan node konsentris ganda berpendar halus (`inner node` + `soft glowing ring`).
> 3. Kartu melayang zig-zag bergantian kiri-kanan dengan tag tahun pill lembut (`2025-NOW`), tipografi peran tegas, dan sudut lengkung modern (`rounded-2xl`).
> 4. Responsif mobile: otomatis menjadi single-column timeline rapi di viewport <768px.

---

## 🎨 Spesifikasi Visual & Layout 8 Tema

### 1. Dark Mode — "Cyberpunk Terminal & Telemetry HUD"
- **Grid:** Asimetris 12-kolom dengan aksen skematik dan micro-grid CSS dot pattern.
- **Hero:**
  - Kiri: Monospaced typing headline, live status pills (`● SERVER ONLINE`, `LATENCY 14ms`).
  - Kanan: Floating interactive code snippet / telemetry box dengan live build status.
- **Projects:** Kartu terminal bergaya window tab `~/projects/[slug].tsx` dengan status compile `[EXEC: LIVE DEMO]`.
- **Experience:** Vertikal Git Graph dengan cabang branch `main` & `feature`, commit hash `6f8a2c`, dan commit message.
- **Tech Stack:** Grid blok memori bergaya heksadesimal dengan bar progress hijau neon/cyan.

### 2. Light Mode — "Swiss Architectural Minimalist & Editorial Grid"
- **Grid:** Swiss International Typographic style, margin luas (*generous negative space*), garis pemisah rambut (1px hairline).
- **Hero:**
  - Tipografi raksasa sans-serif tebal dengan kontras tinggi (display scale).
  - Foto hitam-putih / duotone elegan dengan caption arsitektur di bawahnya.
- **Projects:** Showcase 16:9 bergaya katalog editorial seni rupa dengan metadata tabular terstruktur rapi.
- **Experience:** Index resume horizontal bernomor urut (`2024.01`, `2024.06`) dengan garis pandu halus.
- **Tech Stack:** Tipografi sans murni dengan hover invert instan (hitam pekat ke putih).

### 3. Liquid Glass — "Apple VisionOS & Spatial iOS"
- **Grid:** Floating spatial bento dengan multi-layer `backdrop-blur-3xl` dan radius squircle dinamis (`rounded-[2.5rem]`).
- **Hero:**
  - Kartu mengambang VisionOS dengan highlight specular kilau kaca saat mouse bergerak.
  - Pinned Dynamic Island notification capsule di atas headline.
- **Projects:** Kartu kaca 3D tebal dengan kedalaman z-index dan tombol kapsul frosted semi-transparan.
- **Experience:** Balon notifikasi iOS notification center bertumpuk dengan efek pegas elastis (*spring motion*).
- **Tech Stack:** Ikon App Store squircle dengan efek 3D magnifying glass saat di-hover.

### 4. Catppuccin Mocha — "Warm Café Sketchbook & Artisan Journal"
- **Grid:** Two-Page Open Notebook layout, buku harian desainer dengan tekstur kertas linen/ivory hangat.
- **Hero:**
  - Halaman kiri: Catatan biografi tulisan tangan / serif elegan.
  - Halaman kanan: Foto polaroid dengan bayangan lembut, dimiringkan tipis (`rotate-1`), dan ditempel selotip washi tape.
- **Projects:** Resep kopi artisan / kartu lokakarya kayu dengan jahitan benang border (*stitched borders*).
- **Experience:** Pita pembatas buku kain (*bookmark ribbon*) bertali goni dengan tag kertas tertera tahun.
- **Tech Stack:** Tatakan cangkir (*coaster*) bundar dan stempel cap kayu hangat.

### 5. Sunset Beach — "California Coastal & Horizon Wave"
- **Grid:** Alur horizontal dinamis dengan pembatas kurva SVG gelombang laut halus (*fluid organic waves*).
- **Hero:**
  - Panorama senja tropis dengan siluet daun palem halus dan pendaran matahari keemasan.
  - Profil diletakkan di atas deck mengambang seperti papan selancar.
- **Projects:** Horizon cards memanjang dengan transisi hover mengalun layaknya ombak laut.
- **Experience:** Garis pantai pasang-surut (*tide-line*) yang bertransisi dari warna fajar ke senja jingga.
- **Tech Stack:** Kerikil pantai bulat halus (*beach pebble pills*) dengan warna koral hangat.

### 6. Ramadan — "Moorish Palace & Royal Lantern Court"
- **Grid:** Simetris megah ala serambi istana dengan ornamen lengkungan kubah tapal kuda (*horseshoe mihrab arch*).
- **Hero:**
  - Foto dan headline dibingkai lengkungan gerbang istana emas dengan lentera gantung berayun lembut.
- **Projects:** Kartu jendela istana berteralis geometris islami (*mashrabiya lattice*) dengan aksen emas timbul.
- **Experience:** Garis orbit bulan sabit emas dengan bintang berkilau pada setiap pencapaian.
- **Tech Stack:** Ubin mozaik geometris zellij segi delapan (*Rub el Hizb*).

### 7. Imlek — "Imperial Silk Scroll & Auspicious Crimson"
- **Grid:** Struktur bentangan gulungan sutra horizontal (*traditional silk scroll*) dengan rumbai simpul keberuntungan.
- **Hero:**
  - Konten utama tersaji di atas kain sutra merah kekaisaran yang dibentangkan oleh tongkat gulungan kayu berukir emas.
- **Projects:** Kartu amplop merah (*Hongbao*) bergaris batas emas timbul yang terbuka secara anggun saat disentuh kursor.
- **Experience:** Alur pita awan keberuntungan (*auspicious clouds*) dengan lentera merah bercahaya.
- **Tech Stack:** Koin keberuntungan kaisar dengan tepi emas dan karakter oriental subtle.

### 8. Natal — "Winter Cabin & Frosted Pine Window"
- **Grid:** Suasana hangat dari balik jendela kaca berkabut es di dalam kabin kayu cemara yang nyaman.
- **Hero:**
  - Dikelilingi bingkai es kristal tipis dengan pendaran kehangatan perapian (*warm fireplace hearth glow*).
- **Projects:** Kotak kado natal elegan dengan pita sutra merah atau rak kayu cemara rustic.
- **Experience:** Jejak kaki bersalju di antara deretan pohon pinus dengan lonceng natal berkilau.
- **Tech Stack:** Bola kristal salju (*snowglobe baubles*) dengan pantulan perak halus.

---

## ⚡ Strategi Performa & Zero CLS

Untuk memastikan keunikan layout ini **TIDAK memperlambat website** atau memicu pergeseran tata letak (CLS):

1. **Reserved Container Aspect-Ratios**:
   Setiap section membungkus komponennya dalam container dengan `min-height` tetap untuk desktop dan mobile, sehingga browser tidak perlu menghitung ulang layout geometry saat tema berganti.
2. **CSS Layout Class Switching over Component Duplication**:
   Sebagian besar perbedaan layout dicapai melalui kombinasi CSS Grid template dinamis:
   ```tsx
   <div className={cn(
     "grid gap-6 transition-all duration-300",
     theme === 'dark' && "grid-cols-1 lg:grid-cols-12 font-mono",
     theme === 'light' && "grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x border",
     theme === 'liquid' && "grid-cols-1 md:grid-cols-3 gap-8",
     theme === 'catppuccin' && "grid-cols-1 lg:grid-cols-2 gap-12 font-serif",
     theme === 'sunset' && "flex flex-col gap-10",
     theme === 'ramadan' && "grid-cols-1 lg:grid-cols-12 relative",
     theme === 'imlek' && "grid-cols-1 lg:grid-cols-12 relative",
     theme === 'natal' && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
   )}>
   ```
3. **Lazy Sub-Decors**:
   Ornamen khusus (seperti lentera Ramadan, salju Natal, kanji Imlek, atau daun palem Sunset) tetap berada dalam folder `src/components/themes/` dan dimuat secara dinamis via `next/dynamic` dengan `ssr: false` hanya saat tema terkait aktif.
4. **Bilingual Compatibility**:
   Semua varian layout tetap membaca `useLanguage()` dan store yang sama, menjamin transisi bahasa ID ⇄ EN bekerja instan di semua tema.
