# DESIGN.md: Arah Visual Portofolio

**Pemilik**: Nara Andra Tyaga, siswa PPLG SMK Wikrama Bogor, web developer.
**Stack**: Next.js 15 App Router, TypeScript, Tailwind CSS, Framer Motion.
**Status**: tema utama "Meja Nara", dipilih pemilik pada 29 November 2026 menggantikan tema angkot. Pada 11 Desember 2026 pemilik meminta 5 tema tambahan bertata letak sendiri (lihat `docs/rencana-multi-tema.md`). Kerangkanya sudah ada; tiap tema baru mendapat bagian sendiri di dokumen ini sebelum kodenya ditulis, dan Meja Nara tetap tampilan pertama setiap pengunjung baru.

---

## Design Read

Reading this as: portofolio siswa developer untuk perekrut magang, guru, dan klien kecil, dalam gaya kanvas desain interaktif berwarna penuh (biru elektrik), dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.

Referensi pemilik: yusupsupriyadi.com (kanvas ala Figma: penggaris, kotak seleksi bergagang, kursor bernama, catatan tempel) dan eksis.io (satu warna penuh, ilustrasi yang hidup, latar titik). Bahan itu dipakai ulang dengan isi milik pemilik, bukan disalin (R-30).

## Identitas: meja kerja Nara

Pemilik memilih empat hal yang paling "dia banget": ngoding dan setup meja, game, fotografi, dan musik. Semuanya ditaruh di satu meja kerja yang dilihat dari atas, di atas kanvas desain.

| Minat | Di mana muncul |
|---|---|
| Ngoding & setup meja | laptop yang mengetik kode di hero, alat ditampilkan sebagai keycap yang bisa ditekan |
| Game | HP dengan layar game di hero (bisa diklik), sertifikat sebagai achievement yang terbuka, dengan gambar aslinya |
| Fotografi | kamera di hero (klik = blitz), polaroid foto pemilik, karya ditampilkan sebagai bingkai rol film |
| Musik | lagu favorit "Sekian, Terima Kasih" (Lealona, The Jeblogs) di kartu musik hero dan footer, diputar lewat embed Spotify resmi; riwayat sekolah sebagai playlist; footer ditutup dengan judul lagunya |

Kontak berbentuk jendela obrolan: pesan yang dikirim muncul sebagai gelembung dengan status mengirim/terkirim, lalu catatan sistem "masuk ke kotak pesan Nara". Navbar meniru toolbar alat desain: tembus pandang di atas hero, hitam tinta setelah scroll atau di halaman lain.

Kanvas desain (penggaris, kotak seleksi, kursor "Nara") membingkai semuanya, karena pemilik adalah orang yang membangun tampilan web.

Aturan jujur tetap berlaku: tidak menyebut "senior", tidak menampilkan angka yang tidak diisi pemilik, tidak menampilkan `impactStats` proyek, tidak mengarang judul lagu atau nama game tertentu.

## Token

| Token | Nilai | Pemakaian | Kontras |
|---|---|---|---|
| `--brand` | `#2f4bff` | latar utama seluruh halaman | putih di atasnya 5,9:1 |
| `--brand-deep` | `#1f35d6` | bayangan, garis di atas biru | putih di atasnya 8,3:1 |
| `--brand-soft` | `#dfe4ff` | teks sekunder di atas biru | 4,7:1 di biru |
| `--pop` | `#ffd23f` | sorotan, catatan tempel, kursor | tinta di atasnya 13,2:1 |
| `--ink` | `#0f0f14` | garis tinta, bayangan keras, teks di kartu | 18,3:1 di kertas |
| `--sheet` | `#fbfaf5` | kartu, panel, form | |
| `--ink-muted` | `#55555f` | teks sekunder di kartu | 7,1:1 di kertas |

Dilarang: teks tinta di atas biru (3,3:1, hanya untuk garis), teks kuning kecil di atas biru (4,1:1, hanya judul besar).

## Tipografi

- **Display**: Bricolage Grotesque 800, rapat, ukuran `clamp()`.
- **Teks**: Plus Jakarta Sans.
- **Tangan**: Caveat, hanya untuk catatan tempel dan anotasi.
- **Kode/ukuran**: monospace sistem untuk angka penggaris, ukuran kotak seleksi, dan kode di layar laptop.

## Bentuk

- Kartu putih (`--sheet`) bergaris tinta 2px dengan bayangan keras `4px 4px 0 var(--ink)`.
- Latar biru dengan titik putih tipis seperti kanvas Figma.
- Kotak seleksi: garis putih 2px dengan gagang persegi putih bergaris tinta di empat sudut, plus label ukuran asli (diukur dengan `ResizeObserver`).
- Tidak ada glassmorphism, glow, atau gradien dekoratif.

## Gerak (MOTION 3) dan tujuannya

| Gerak | Tujuan |
|---|---|
| Nama naik baris per baris, lalu kursor "Nara" terbang dan kotak seleksi muncul di sekitar nama (CSS, jalan tanpa JS) | perkenalan: "orang ini yang membangun halaman ini" |
| Benda di meja bisa digeser (desktop, pointer mouse) | mengajak bermain, menunjukkan halaman ini dibuat dengan tangan |
| Intro sekali per sesi: file kosong "nara.fig" dengan satu frame yang terisi biru lalu membuka jadi kanvas, lalu benda meja dijatuhkan satu per satu | pembukaan seperti membuka file desain |
| Laptop mengetik kode; equalizer kartu musik hanya bergerak saat lagu Spotify benar-benar diputar | menghidupkan minat ngoding dan musik, jujur soal status lagu |
| Benda meja bergeser melawan arah mouse sesuai kedalaman dan bernapas pelan saat diam | meja terasa nyata dan hidup |
| Penggaris menunjukkan posisi x mouse | detail alat desain |
| Huruf nama memantul seperti karet saat disentuh kursor | mengajak bermain dengan nama |
| Pena di toolbar hero: pengunjung bisa mencoret kanvas, coretan memudar setelah sekitar 4 detik | momen bermain bebas di kanvas |
| Kursor "Nara" ikut turun ke judul tiap seksi dan menggambar kotak seleksi di sana | memandu pembaca seperti kolaborator Figma |
| Judul seksi naik kata per kata, lalu garis penanda kuning tergambar dari kiri di bawahnya | ritme saat masuk seksi baru, tanpa teks penjelas tambahan |
| Hover berbeda per jenis benda: garis hover Figma di judul, label navbar bergulir, sproket film berjalan, badge achievement berkilat, garis scrub di baris playlist, keycap terangkat | tiap benda punya reaksi sendiri |
| Klik kamera = blitz, bunyi rana, dan polaroid salah satu karya keluar dari kamera lalu "dicuci"; klik HP = skor game bertambah | momen kecil yang bisa dimainkan, sekaligus jalan pintas ke karya |
| Foto karya "dicuci": dari abu-abu ke berwarna saat masuk layar; di desktop rol film menempel dan bergeser ke samping mengikuti scroll | motif fotografi dan film, memandu mata ke karya |
| Bilah progres playlist terisi mengikuti scroll | menunjukkan urutan waktu riwayat |
| Equalizer di playlist riwayat bergerak sekitar 5 detik saat masuk layar, lalu diam | menandai sekolah yang masih berjalan tanpa gerak terus-menerus |
| Badge achievement terbuka (gembok jadi piala) saat masuk layar, sertifikat terbaru meluncur seperti notifikasi game | motif game, menyorot sertifikat terbaru |
| Gelembung obrolan muncul saat pesan dikirim | memastikan pesan benar-benar berangkat |
| Keycap turun saat ditekan | umpan balik tekan |
| Saat hero discroll, frame hero mengecil ke kanvas yang lebih gelap (angka zoom di toolbar ikut turun dari 100% ke 88%), benda meja berpencar ke samping sesuai kedalaman, dan teks turun pelan | rasa menarik mundur kamera di kanvas Figma |
| Tiap seksi adalah frame terpisah bergaris tinta di kanvas gelap, dengan celah kanvas di antaranya; frame yang masih di bawah layar menunggu sedikit mengecil (93%), lalu sekali saja membesar penuh saat masuk layar sementara gagang seleksi Figma berkedip di keempat sudutnya. Hanya transisi CSS pada transform, tidak dihitung ulang tiap scroll | berpindah dari frame ke frame, seperti klik ke frame berikutnya, tetap ringan |
| Shortcut ala Figma: P pena, V pilih, Esc berhenti, ? daftar shortcut | alat desain yang terasa asli bagi pengguna keyboard |
| Membuka proyek: gambar proyek membesar dari kartunya sampai memenuhi layar, lalu memudar memperlihatkan halaman proyek | seperti klik dua kali sebuah frame di Figma |

Semua gerak dimatikan saat `prefers-reduced-motion` aktif (rol film jadi grid biasa, intro dilewati, coretan pena tidak memudar sampai pena ditutup, frame tidak di-zoom, proyek dibuka tanpa zoom). Aturannya ada di CSS (`motion-reduce:` dan `atRest` di `ui.tsx`), bukan di JS pada tampilan pertama, karena HTML yang berbeda dari kiriman server membuat halamannya gagal dibuka. Di HP (di bawah 640px) benda meja menjadi satu baris yang digeser ke samping, supaya seksi Tentang tidak terdorong satu layar ke bawah. Benda hanya bisa digeser dengan mouse dan di layar minimal 1280px (lapisan meja tersembunyi di bawah itu), supaya scroll di layar sentuh tidak terganggu dan benda tidak menumpuk di tengah saat jendela diubah ukurannya.

## Sertifikat, riwayat, dan tentang

Aturan yang sama untuk ketiga tema 2D (Meja Nara, Kamar malam, Ruang gelap); bentuknya mengikuti tema masing-masing.

- **Urutan**: sertifikat dari tanggal terbaru (`sortCertificates()`), riwayat dari yang pertama sampai sekarang (`journeyStops()`), supaya garis waktunya terbaca searah.
- **Gambar asli** sertifikat tampil di daftar (`CertificatePicture`, bingkai 10:7 di atas kertas putih). Klik membuka jendela detail dengan tombol sebelumnya dan berikutnya; Ctrl+klik dan mesin pencari tetap mendapat halaman sertifikatnya (`CertificateLink`).
- **Tanggal** ditulis lengkap sesuai bahasa ("9 Sep 2026", "2025 – Sekarang"), bukan isi mentah dari admin.
- **Menu Riwayat membuka riwayat**: di Kamar malam dan Ruang gelap, garis waktunya di atas dan bio di bawahnya. Meja Nara punya bagian Tentang sendiri.
- **Tentang diisi dari admin**: judul, bio, empat kartu fakta (`profileFacts()`), dan judul daftar alat. Baris yang label atau nilainya kosong di kedua bahasa tidak tampil. Kartu Properti di Meja Nara menambahkan jumlah karya dan sertifikat, yang dihitung dari datanya.
- Paling banyak 4 kegiatan tampil per sekolah; tombolnya menyebut sisanya ("Lihat detail dan 3 kegiatan lain").
- Kosong, gagal, dan sedang memuat punya kalimat sendiri (`useListNote()`), juga gambar yang gagal dimuat. Selama memuat, ruangnya sudah dipesan setinggi isinya supaya halaman tidak meloncat.
- Dengan teks 200% di HP, nama dan judul turun ke bawah logo atau gambarnya, tidak terpotong.

Meja Nara: kisi sertifikat sengaja seragam, karena isinya dokumen sejenis yang dibaca sekilas untuk mencari satu nama. Di bawah 1024px kartunya jadi baris dengan gambar kecil supaya halaman tidak memanjang. Riwayat tetap playlist: logo sekolah disambung garis, garis putus-putus menuju tempat magang.

## Teks

Judul dan keterangan seksi di semua tema ditulis polos dan langsung ("Karya", "Sertifikat", "Sekolah dan pengalaman"). Tidak ada kalimat yang menjelaskan metafora tema, seperti "tiap karya dijepit di tali" atau "satu sekolah, satu lagu": temanya cukup terlihat dari tampilan, dan kalimat seperti itu membuat halaman terasa seperti portofolio buatan AI.

## Aksesibilitas

- Kontras WCAG 2.2 AA (tabel token di atas).
- Tautan "Lewati ke konten" hanya muncul saat fokus dari keyboard (`focus-visible`), karena Next.js memindahkan fokus ke awal halaman setelah navigasi, misalnya saat logo NAT diklik.
- Fokus terlihat: garis tinta 3px dengan jarak 2px (3,3:1 di atas biru, 18:1 di atas kartu).
- Target sentuh minimal 44x44px.
- Benda meja yang hanya hiasan diberi `aria-hidden`; yang bisa diklik adalah `<button>` berlabel.
- Dwibahasa ID/EN lewat `useLanguage()`.
- Tidak ada em dash.

## Dashboard admin (`/admin`)

Dipakai pemilik di laptop dan HP untuk mengisi situs, jadi yang utama cepat dan jelas: **ENERGY 1 / RHYTHM 1 / MOTION 1**. Warnanya token shadcn (`--primary`, `--card`), bukan token tema, supaya tampilannya sama di tema mana pun.

- **Di bawah 1280px**: satu menu berkelompok (`AdminMenu`). Bagian yang berupa daftar (Proyek, Sertifikat, Journey, Tech Stack, Blog, Testimoni, Short Link) menampilkan daftarnya dulu; formulirnya terbuka lewat tombol "Tambah ..." atau ikon pensil, dan ditutup lewat "Kembali ke daftar" atau tombol Kembali. Mulai 1280px menunya tab, dan formulir berdampingan dengan daftarnya.
- **Tombol di tiap baris** (`RowAction`, `RowLink`) selalu tampil, minimal 44x44px, dan menyebut barangnya untuk pembaca layar ("Hapus proyek Sigi").
- **Isian** memakai `useDraft()` atau `useItemForm()`: data baru dari Firestore hanya masuk ke kolom yang belum diketik. Isian dihitung tersimpan setelah server menjawab, lalu formulirnya menampilkan yang benar-benar tersimpan. Bagian yang belum disimpan ditandai di menu, dan pemilik ditanya dulu sebelum isian itu hilang (`whenSafe()`).
- **Menghapus dan menimpa data selalu bertanya dulu** (`useQuestion()`), dengan tombol yang menyebut akibatnya ("Ya, Hapus", "Buang isian").
- **Pesan gagal** menyebut sebab dan langkah berikutnya (`saveErrorText()`, `AI_FAILURE_TEXT`), bukan teks Inggris dari Firebase.
- **AI hanya merapikan atau menerjemahkan tulisan yang sudah ada.** Kalau gagal, isiannya tidak berubah. Jangan pernah mengisi kolom dengan kalimat cadangan: pengunjung membacanya sebagai klaim pemilik.
- **Daftar dan panel memakai `grid-cols-1`**. Tanpa itu, satu judul panjang melebarkan seluruh daftar dan tombolnya keluar dari layar HP.

## Memilih tema

Menu tema di navbar (ikon palet) menawarkan semua tema yang siap: Meja Nara, Kamar malam, Ruang gelap, dan Taman Nara. Di layar di bawah 768px ikon yang sama tidak membuka menu: sekali tekan langsung pindah ke tema berikutnya secara berurutan, dan label tombolnya menyebut tema sekarang dan tema tujuan. Ikonnya mengikuti tema yang aktif (pena untuk Meja Nara, bulan untuk Kamar malam, kamera untuk Ruang gelap, daun untuk Taman Nara), dan sesaat setelah berganti ikon itu muncul dengan putaran kecil sementara nama tema baru tampil di bawah tombol selama sekitar 2,5 detik. Pilihan disimpan di cookie `nara-tema`; server langsung mengirim beranda tema itu dan skrip `<head>` memasang `data-tema` di `<html>`, jadi semua halaman ikut warna temanya tanpa kedip. Cara kerjanya ada di `docs/rencana-multi-tema.md`.

## Tema: Kamar malam (id `malam`)

Bukan meja Meja Nara yang digelapkan: beranda ini satu adegan kamar Nara di malam hari, dilihat dari depan. Ada jendela ke Bogor dan Gunung Salak, rak, kalender dinding, lemari sertifikat, dan meja dengan lampu. Saat digulir, senter menyorot satu benda per kali, dan tiap benda membuka seksinya.

### Token (menimpa token Meja Nara di `[data-tema='malam']`)

| Token | Nilai | Kontras |
| --- | --- | --- |
| `--brand` | `#1c2a6b` (dinding) | teks putih 13,2:1, kuning `--pop` 9,1:1 |
| `--brand-deep` | `#0b0f2a` (langit, lantai) | |
| `--brand-soft` | `#c9d2ff` | 8,9:1 di atas `--brand` |
| `--sheet` | `#f4f0e4` (kertas, kusen, rak) | tinta di atasnya 16:1 |
| `--line` | `#d2cec0` | |

Tinta di atas biru malam hanya 1,44:1, jadi tinta dipakai sebagai garis benda di atas kertas atau di dalam adegan, tidak sebagai teks di atas biru. Garis fokus memakai `--pop` dengan cincin tinta.

### Tata letak beranda (`src/themes/malam/`)

1. **Tur kamar** (`#hero`): adegan menempel di layar selama lima perhentian gulir: meja, rak, kalender, lemari, jendela. Di desktop nama dan kartu keterangan di kiri, adegan di kanan; di HP nama, adegan, lalu kartu. Benda di adegan dan titik perhentian di bawah kartu adalah tombol yang memindahkan senter. Nama (`h1`) selalu tampil sejak cat pertama.
2. **Rak karya** (`#portfolio`): karya berdiri di atas papan rak, tiga per papan di desktop; judul dan tautan di bawah papan.
3. **Perjalanan dan tentang** (`#journey`): garis waktu dari sekolah pertama sampai sekarang. Tiap riwayat punya lembar kalender (pita kuning dengan dua lubang, tahun mulai) yang disambung garis, putus-putus bila masih berjalan. Di bawahnya "Tentang saya": bio dengan kalimat pertama besar dan fakta sebagai catatan berselotip.
4. **Lemari sertifikat** (`#certificates`): 8 terbaru (6 di bawah 768px) berdiri di papan lemari sebagai gambar asli berbingkai kertas, dengan judul, penerbit, dan tanggal di bawah papannya, lalu tautan ke semua.
5. Kontak dan footer bersama.

Jumlah buku di rak (paling banyak 10) dan piala di lemari pada adegan mengikuti jumlah karya dan sertifikat dari admin; di samping buku ada kamera, tanaman, tumpukan kaset, dan konsol game supaya rak tidak kosong. Tahun di kalender adalah tahun riwayat terbaru. Tur menempel sepanjang 340svh di desktop dan 260svh di HP, supaya lima perhentian tidak memakan lima layar penuh di HP.

### Gerak dan tujuannya

| Gerak | Tujuan |
| --- | --- |
| Senter (lingkaran terang di tengah gelap tinta 62%) pindah ke benda berikutnya, 700ms | menunjukkan seksi mana yang sedang dibicarakan kartu |
| Kartu keterangan memudar masuk 260ms saat senter pindah | isi kartu berganti tanpa terasa melompat |
| Lampu meja bisa dimatikan; irisan cahayanya hilang dan kamar di luar senter jadi lebih gelap (80%) | satu benda yang bisa dimainkan di adegan |
| Karya dan sertifikat terangkat sedikit dari papan saat disorot | umpan balik bahwa bisa diklik |

Cahaya lampu dan senter berupa bentuk datar bersudut tegas, tanpa blur, glow, atau gradien. Saat `prefers-reduced-motion` aktif, senter dan kartu berpindah tanpa transisi.

## Tema: Taman Nara (id kaset)

Reading this as a portfolio homepage for internship recruiters, teachers and fellow developers. The experience is a single-screen (`h-svh overflow-hidden`, no vertical page scroll) interactive 3D terrace desk in Bogor overlooking misty Gunung Salak (**Meja Teras Taman Nara**). ENERGY 2 / RHYTHM 3 / MOTION 2.

Stage 1 (`#hero`) renders an elevated 3/4 view over a warm teak wooden terrace desk with a stitched deep-green mat, a **ThinkPad E14** laptop featuring a full 6-row ANSI keyboard (81 instanced keycaps including a `5.5u` Spacebar, inverted-T arrows, transparent legend overlay, 3-button TrackPoint bar, and red TrackPoint nub seated at the `G`/`H`/`B` seam), and a spacious **`26 × 16` Bali-Bogor highland cafe (`KOPI TERAS SALAK`)** set on a **continuous `160 × 120` vertex-displaced highland terrain** overlooking **3 sculpted ridged-FBM 3D volcanic mountain massifs** (`ridgeDistant` `180×22` at `z = -56`, `ridgeFar` `136×16` at `z = -38`, `ridgeNear` `108×11.5` at `z = -24`, forest canopy micro-noise shading & altitude zones) bathed in **3 drifting GLSL FBM sea-of-clouds mist ribbons** beneath a stratified cloud sky and golden sun bloom (`camera.far = 160`). The exterior `-Z` cliffside overlook replaces any flat railing with a cantilevered dark-slate bar counter (`[-12.6, 4.4]` and `[7.6, 12.6]`, keeping the `[4.6, 7.4]` open stair gate), 6 slatted matte-black high bar stools facing the valley, 4 mini pagoda post lanterns, sloping terrain & stone retaining risers sealing all terrace/tier drops, 8-step stairs down to a 3-tier terraced **sawah** (bunds with `320` grass tufts, water shimmer, and **`2,200` 5-blade arching rice tufts = `11,000` curved blades** in one `InstancedMesh`), below it a whole valley of **rice terraces** (`rice-valley.ts`) that follow the contour lines down into the valley and up the far side to a forest edge with coconut palms, flooded, young, green and golden fields next to each other, and 14 banana clumps between them, a roomier bamboo/thatch **saung** gazebo anchored to a solid pad, **coconut palms** (`coconut-palm.ts`: 19 arching leaves in a spiral around a slender ringed trunk, from the youngest standing up in the middle to two dead ones hanging below the nuts; no leaf reaches the café roof or a visitor's face) and **banana clumps** (a tall plant with fruit, a half-grown one and a young shoot), a **`160`-tree hillside rainforest `InstancedMesh`** framing the outer flanks while keeping the central mountain sightline clear, planted hills to the south, west and east (`plantBackHills`: a closed row of trees and bushes along the crest, loose trees down the slopes) so the view away from the mountains is forest too, organic broadleaf forest silhouettes (`makeGardenSilhouettes`), and 4 interactive standing-height wooden signposts (`portfolio`, `journey`, `contact`, and `certificates` at the end of the hill trail). The café itself is a Sundanese **julang ngapak** (`cafe-building.ts`), a bird with its wings spread: a steep roof in the middle, wings that flatten out to both sides, crossed boards on the ridge, a rising sun of slats in front of paper in both gables, and river stones around the foot of the walls. The steep part begins behind the desk chair, so nobody at the desk looks at a roof. `cafeCeilingY(x)` says how high the roof is above a place: columns end and lamps hang there. The rear `+Z` cafe interior features honey-oak plank floors with a pebbled garden border, a cream plastered back wall with dark walnut vertical wainscoting, teak columns on stone feet that branch out under the roof, a woven bamboo ceiling between dark rafters, tall walnut-framed glass windows and double doors (`x = ±12.6`), woven rattan dome pendant lamps, sculpted curved-back wishbone chairs with cane seats, 5 X-trestle teak dining tables with `T1`–`T3` tent cards and bud vases/pampas sprigs, a left-rear lounge sofa, a split AC unit, wall speaker, indoor Areca palm, curved river-stone planter bed filled with layered arched leaf-fan clusters, overhead string lights, a wooden desk chair (`seat-chair`), and the roofed `KOPI TERAS SALAK` espresso bar (dual-portafilter espresso machine, grinder, glass pastry display case, bar stools, shelves, and chalkboard menu facing `-Z`). The café shows its name on a `KOPI TERAS SALAK` board under the front gable, on the back wall and above the exit door, with a row of dark-framed windows with bamboo blinds on the back wall. Boards and windows are pictures on a plain wall (`makeOuterWallTexture`), not holes in it. At night they glow together with the paper in the gables and the woven lamps, and one warm light comes on inside only while the visitor is outside (`outsideCafe`), so the desk keeps its own night mood. Four clickable props on the desk (`nametag` featuring Nara's real portrait with Salak + initials fallback, hinged two-part `notebook`, `sketch` drafting sheet, and `mug` with rising steam puffs) lift in front of the camera on click for 360° drag rotation, 180° flip, and wheel zoom, while a live-typing procedural laptop terminal reflects hovered/inspected objects and updates the notebook checklist as items are inspected. Visitors press **`Jelajah`** (`explore` mode, proportional standing `EYE_HEIGHT = 2.65`) to walk the cafe terrace, stairs, sawah, and saung in first person via Pointer Lock mouse look (the click on `Jelajah` or `Pergi ke` already takes the mouse, dragging works as well), `WASD`/Arrow keys, `Shift` sprint, `E` proximity interactions, `R` to sit back at the desk, or a thumb stick on any touch screen; the **`Pergi ke`** menu puts them right in front of a sign. Clicking the 3D Laptop, the open notebook callout, signposts, a held prop's button, or Navbar hash links (`#portfolio`, `#journey`, `#certificates`, `#contact`) opens **`WorkspaceModal`** with tabbed access to Karya, Riwayat, Sertifikat, and Kontak (Turnstile-protected) inside an internally scrollable dialog, keeping the outer page locked to the 3D desk. Four lighting moods (`pagi`, `siang`, `sore`, `malam` plus `auto` by local hour) smoothly shift the GLSL sky dome gradient and drifting stratified clouds, 3 sea-of-clouds mist ribbons, 3 sunlit-rim mountain massifs, stars, sunlit dust/outdoor fireflies, terrace string lights, pagoda lanterns, and the practical desk lamp. Procedural canvas textures and shaders require zero external models, textures, or URL fetches.

### Tokens (overrides Meja Nara tokens for `data-tema=kaset`)

| Token | Value | Use |
| --- | --- | --- |
| `--brand` | `#1f5843` | garden green, white text 8.28:1 |
| `--brand-deep` | `#123025` | shaded ground, white text 14.24:1 |
| `--brand-soft` | `#d9f0e4` | text on brand, 6.92:1 |
| `--pop` | `#eebe54` | path and markers, ink on it 11.04:1 |
| `--sheet` | `#f7f2e5` | warm paper, ink on it 17.10:1 |
| `--line` | `#ded8c6` | paper dividers |
| `--wood` | `#4a3223` | walnut board under the controls and the window's header, white on it 11.9:1, mustard on it 6.8:1 |

The rendered landscape also reads dedicated scene tokens (`--taman-sky`, `--taman-horizon`, `--taman-cloud`, `--taman-haze`, `--taman-ground`, `--taman-soil`, `--taman-bark`, `--taman-stone`, `--taman-leaf`, `--taman-leaf-light`, `--taman-ridge`, `--taman-ridge-light`). These colors describe natural surfaces and atmospheric depth; the page's interactive panels continue to use the accessible theme tokens above.

Text on the green scene uses white or brand-soft. Focus uses mustard with an ink ring. No glow, glass, or gradients.

### Homepage layout (`src/themes/kaset/`)

1. **Teras Meja & Sawah 3D** (`taman-stage.tsx` + `terrace-textures.ts` + `terrace-world.ts` + `cafe-building.ts` + `rice-valley.ts` + `coconut-palm.ts` + `canal.ts` + `waterfall.ts` + `mouse-look.ts` + `Home.tsx`) locks `<main>` to `h-svh overflow-hidden` and renders the interactive 3D desk (ThinkPad E14 with 6-row ANSI keyboard, TrackPoint between `G`/`H`/`B`, and clickable hotspot; `nametag` with real portrait photo `avatarUrl` → `/nara-andra-tyaga.jpg` → `/profile-fallback.jpg`; hinged `notebook`; `sketch`; and `mug`) overlooking the cantilevered dark-slate cliffside bar (`[-12.6, 4.4]` / `[7.6, 12.6]`, 6 slatted black bar stools, 4 pagoda lanterns), 3-layer misty mountain vista with stratified clouds, `26 × 16` Bali-Bogor wood/plaster `KOPI TERAS SALAK` cafe interior (plank floor, walnut wainscot, framed glass windows, julang ngapak roof with a woven ceiling, woven rattan pendant domes, curved-back wishbone cane chairs, 5 X-trestle teak tables w/ `T1`–`T3` tents & bud vases, lounge sofa, split AC, speaker, indoor Areca palm, curved stone planter, roofed espresso bar & pastry display case, overhead string lights, desk chair `seat-chair`), `[4.6, 7.4]` open-gate 8-step staircase, 3-tier terraced sawah with instanced rice stalks, roomier saung, flanking palms, an irrigation canal along the left edge of the paddies, a waterfall beyond the end of the lane, and 4 interactive standing-height wooden signposts (`portfolio`, `journey`, `certificates` at the end of the hill trail, `contact`). The seated camera keeps Gunung Salak above the laptop at every screen shape. What is written on the props and the laptop follows the visitor's language (`say()`).
   - **Irrigation canal** (`canal.ts`, laid out in `canal-map.ts`): straight weathered concrete with shallow brown water, two weirs, stones that catch dead banana leaves, and a small gate house at the end. A connected feeder canal (`buildFeederCanal()`, `FEEDER_CANAL_POINTS`) carries water from the eastern spill of the waterfall pool through a culvert under `jalan tikus` and beneath a stone trail bridge into the head of the main canal. The visitor walks beside it on the bank, from the overlook down to the gate house, across the bridge, and cannot step over the wall.
   - **Waterfall** (`waterfall.ts`, laid out in `curug-map.ts`): from the end of the lane a dirt path climbs to a round place in front of a bowl in the hill, with two broad falls and a thin one, hanging moss, a turquoise pool, mist, and someone sitting on a boulder. It opens to the north so the sun shines on it all day. Three signs (`CURUG_SIGNS`) lead there from the cafe door.
   - The maps hold numbers and small functions only. `terrace-world.ts` shapes the ground, the walk and the planting with them, so nothing grows in the water and the trench always fits the walls.
2. **Walnut board** (`garden-hero.tsx`, shared looks in `labels.ts`) is the only thing on top of the scene: one board at the bottom with paper labels on it, made like the signposts, so the view stays free. Name, sections and CV live in the navbar and are not repeated here; only below `sm`, where the navbar has no room for the name, the board's first line says whose desk it is. One mustard action per state:
   - Seated: `ID Card`, `Jurnal`, `Sketsa`, `Kopi`, the mustard **`Jelajah`**, and `Pengaturan`. Below `md`, where the navbar links fold away, there is also `Karya`.
   - Holding a prop: a paper card with `Balik`, `Taruh lagi`, and the section that prop belongs to.
   - Exploring: `Pergi ke` (the four signs and the waterfall, each with where it is), `Duduk`, `Pengaturan`, and a one-line hint for the input in use. A mustard `Buka ...` appears next to a sign, whose marker shrinks away as the visitor walks up to it. Touch screens of any size get the stick (`walk-stick.tsx`); with the mouse captured the board turns into the list of keys, and a click in front of a sign opens it, since there is no cursor to press the button with.
   - `Pengaturan` holds time of day, button sounds, and the song. The menu stays mounted while closed, so the song keeps playing; Spotify loads only after play is pressed.
   - A selected label stays mustard under the mouse (`labelOn`); hover never hides a state.
   - On a phone held sideways (`max-height: 500px`) the menus use two columns (an odd last entry takes both) and the `Buka ...` button moves to the corner, away from the sign.
   - Without WebGL the board says so and offers the four sections.
3. **Workspace window** (`workspace-modal.tsx`) is a Radix dialog with Radix tabs drawn as index cards. It fills a phone screen and is a window from `sm` up. Escape goes back one step at a time (certificate detail, window, held prop), and focus returns to what opened it.
   - **Karya** (`ProjectGarden` in `sections.tsx`): a row of thumbnails to pick from and one sheet with the whole 16:9 picture, what it is, and its links.
   - **Riwayat** (`journey-timeline.tsx`, logic in `src/lib/journey.ts`): a line from the first school to now with the school logos, then the most used tools, then the bio and facts apart from it.
   - **Sertifikat** (`certificate-gallery.tsx`): every certificate with its real picture, newest first, filtered by issuer. Cards from `sm`, a compact list with a select on phones. The shared detail sheet steps to the previous or next one in the current filter.
   - **Kontak** (`garden-contact.tsx`): the Turnstile-protected form beside the direct channels.
4. **Navbar routing** (`Home.tsx`) intercepts `header a[href^="#"]` clicks and `hashchange` events for `#portfolio`, `#journey`, `#certificates`, and `#contact`, opening the corresponding `WorkspaceModal` tab without scrolling. The address follows the window however it was opened, and drops the `#` part when it closes.

### Motion and access

| Motion | Purpose |
| --- | --- |
| Subtle cursor parallax and drag-to-look around the elevated 3/4 terrace desk in `'seated'` mode | gives spatial depth while keeping the viewport locked to the desk |
| First-person `'explore'` mode with Pointer Lock look from the first click (`mouse-look.ts`; Chrome refuses for about a second after Escape, so it asks again; the cursor comes back for the search, the terminal, menus and windows; dragging still works), `WASD`/Arrow walking, `Shift` sprint, subtle head-bob, `E` proximity signposts/chair, `R` to sit back, and a thumb stick that walks faster the further it is pushed | lets visitors walk the terrace, stairs, sawah, and saung freely while `clampPlayerPosition` keeps them out of obstacles |
| A 320ms fade when `Pergi ke` moves the visitor to a sign or the waterfall | shows that the place changed without a dizzying flight; skipped with `prefers-reduced-motion` |
| Raycast hover lift and click-to-inspect lift with live shadows, 360° drag rotation, 180° flip, and wheel zoom (only while inspecting) | lets visitors examine the nametag, hinged journal, project sketch, and coffee mug up close |
| Clickable 3D Laptop hotspot, open-notebook callout, the board's labels, and one-step `Escape` | keeps every prop and portfolio section reachable via mouse, keyboard, screen reader, and touch |
| Smoothly lerped `pagi`/`siang`/`sore`/`malam` mood transitions and live-typing laptop screen | ties lighting, sky/clouds, valley mist, stars, fireflies, string lights, and practical lamp warmth to the time-of-day toggle; with reduced motion the new time shows at once, because only one frame is drawn |
| Water that flows in the canal, the falls and the pool | makes concrete and rock read as places with water; with `prefers-reduced-motion` its clock stands at 0, so the water is still but complete |

The 3D stage uses one WebGL canvas (`ACESFilmicToneMapping`, `PCFShadowMap`) with procedural `THREE.CanvasTexture` stationery/wood/screen/keyboard/signpost maps and a custom GLSL sky dome. It has to stay light:

- `quality.ts` picks `full` or `light` from the device (touch, memory, cores). `light` has about half the plants, 2 lamps instead of 4, a `512` shadow map instead of `1024`, and a pixel limit. If frames still arrive late, the resolution drops one step, and goes back when that does not help.
- `scene-optimize.ts` joins still objects that share a material, cuts the forest into areas so what is behind the camera is skipped, and lends a fixed number of real lights to the lamps that matter most from where the visitor stands and looks. With two of them (`light`), a far lamp gets one only when it is in view itself. Plain paints (no texture, no glow) are joined even when their colours differ, so one more colour costs nothing and one more texture costs a draw call. They are drawn first; two surfaces in exactly the same plane will flicker, so keep them a little apart. Build the scene from small readable meshes and let this do the joining; pass anything that moves in `moving`.
- The mountains' relief is baked once into a texture, shadows are redrawn only when something on the desk moves, and behind the open window the scene draws one frame and stops.
- The canal, feeder canal, and pool share one water shader (`makeWaterMaterial()` in `water-parts.ts`, with animated micro-normals for Fresnel sky/sun glint, caustics, and foam). three.js draws materials whose shader text is the same with one program, so whatever differs between them (colour, shine, waves) has to be a uniform, never a number written into the shader. Wet concrete, cliffs, and boulders use `makeSculptedSurfaceMaterial()` for world-space micro-bump detail and waterline wetness sheen without adding draw calls.
- three.js is loaded only by this theme's page (`src/app/tema/kaset/page.tsx`), after the page itself is on screen.

 Async ID portrait loading triggers an immediate redraw callback even when `prefers-reduced-motion` is enabled. Ambient animations (sky clouds, leaf sway, swaying rice stalks, mug steam, dust/fireflies, stars, laptop terminal cursor, head-bob, and smooth prop/camera damping) pause when the stage is outside the viewport (`IntersectionObserver`), the tab is hidden (`document.hidden`), or `prefers-reduced-motion` is enabled, and raycast/parallax/WASD/Pointer Lock interactions pause while `WorkspaceModal` is open. Geometries, materials (`Mesh`, `LineSegments`, `Points`, `Sprite`), `instanceof THREE.Texture` background/environment maps, `laptopController`, `worldHandle.dispose()`, tracked `CanvasTexture`s, event listeners, and the WebGL renderer are disposed on unmount. A static SVG terrace fallback stays visible before WebGL initializes or when WebGL is unavailable, and all portfolio content remains accessible inside `WorkspaceModal`.
## Tema: Ruang gelap

Ide: kamar gelap tempat foto dicetak. Karya digantung sebagai lembar cetak di dinding, dan tiap gambar muncul pelan seperti foto yang baru dicelup cairan pengembang. Suasananya tenang, interaktif, dengan gerak sedang. Tidak ada teks kostum atau dunia fiksi.

### Token (menimpa token Meja Nara)

| Token | Nilai | Kontras |
| --- | --- | --- |
| `--brand` | `#141414` | teks putih 18,4:1 |
| `--brand-deep` | `#0a0a0a` | latar pita film riwayat |
| `--brand-soft` | `#c8c4bc` | 10,6:1 di atas `--brand` |
| `--pop` | `#ff4d3d` (lampu aman merah) | 5,6:1 di atas `--brand`, tinta di atasnya 5,8:1 |
| `--tray` | `#ffb547` (lampu baki amber, baru) | 10,5:1 di atas `--brand` |
| `--fixer` | `#2dd4bf` (cairan pengembang, baru) | 9,9:1 di atas `--brand` |

Tiga lampu ini dipakai bergantian: tiap seksi, karya, riwayat, dan baris sertifikat mengisi `--accent` dengan salah satunya (lewat `toneStyle` di `src/themes/kamar-gelap/ui.tsx`). Seksi Karya memakai amber, Riwayat memakai hijau kebiruan, Sertifikat memakai merah.

`--ink`, `--sheet`, `--line` dan token shadcn tidak berubah, karena kartu dan lembar cetak tetap kertas. Garis fokus berubah ke `--pop` karena garis tinta hilang di ruang gelap.

### Tata letak beranda

Halaman lain (proyek, blog, sertifikat) tetap memakai tata letak Meja Nara dengan warna gelap. Beranda punya tata letak sendiri (`src/themes/kamar-gelap/`) dan berkas halaman sendiri (`src/app/tema/kamar-gelap/page.tsx`) supaya pengunjung tema lain tidak mengunduhnya:

1. Hero: tiga lampu dan satu baris tetap "Siswa PPLG · SMK Wikrama Bogor" (peran dari admin tidak dipakai, lihat aturan jujur), nama yang muncul per huruf, satu lembar cetak karya unggulan di kanan, dan pita film berisi gambar karya yang bergeser di belakang.
2. Dinding cetak: karya dijepit di tali, berjajar ke samping, digeser dengan scroll, tombol, atau panah keyboard.
3. Riwayat sebagai satu pita film yang sudah dicuci, dari sekolah pertama sampai sekarang: turun di HP, menyamping dari 768px, dan berlanjut keluar layar selama masih berjalan. Di bawahnya tentang dan fakta singkat.
4. Log sertifikat: 8 terbaru sebagai baris berisi tanggal, judul, dan penerbit. Di bawah 1024px tiap baris punya gambar kecil (6 baris di HP); di laptop satu cetakan besar tergantung di sampingnya dan mengikuti baris yang disorot atau difokus. Lalu tautan ke semua.
5. Kontak dan footer bersama.

### Gerak dan tujuannya

| Gerak | Tujuan |
| --- | --- |
| Gambar hero muncul dari pucat ke abu-abu ke berwarna (2,8 detik) | rasa foto yang sedang dicetak; gambar sudah terlihat sejak awal supaya LCP tidak tertunda |
| Huruf nama muncul satu per satu, dari warna lampunya dan buram ke putih | nama ikut "dicetak", dan memperkenalkan tiga warna sejak awal |
| Tiga lampu di atas peran meredup bergantian | ruangan terasa hidup tanpa mengganggu bacaan |
| Pita film bergeser pelan di belakang hero (satu putaran per menit) | gerak latar yang tenang, sekaligus cuplikan semua karya |
| Lembar cetak bergoyang di jepitannya: didorong kecepatan scroll lalu kembali pelan, ditambah ayunan kecil sendiri | dinding karya terasa seperti benda nyata yang disentuh |
| Balok warna menyapu judul seksi lalu memperlihatkan teksnya, garis warna yang sama tertinggal di bawah | penanda pindah seksi, tiap seksi dengan warnanya |
| Cetakan besar sertifikat muncul dari abu-abu ke berwarna saat gambarnya tiba (0,5 detik) | menandai bahwa gambarnya sudah berganti ke baris yang disorot |
| Karya di dinding berwarna saat sampai di tengah (memakai `.develop`) | memberi tahu karya mana yang sedang dilihat |
| Lembar cetak naik sedikit saat disorot | umpan balik bahwa bisa diklik |
| Garis warna menyapu baris sertifikat saat disorot atau fokus, dan di laptop tetap di bawah baris yang cetakannya tergantung | umpan balik baris aktif |

Semua gerak ini mati saat `prefers-reduced-motion` aktif: nama dan judul langsung tampil, pita film dan lembar cetak diam, dan garis judul langsung penuh.
