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
| Game | HP dengan layar game di hero (bisa diklik), sertifikat sebagai achievement yang terbuka |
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
| Badge achievement terbuka (gembok jadi piala) saat masuk layar, sertifikat terbaru meluncur seperti notifikasi game | motif game, menyorot sertifikat terbaru |
| Gelembung obrolan muncul saat pesan dikirim | memastikan pesan benar-benar berangkat |
| Keycap turun saat ditekan | umpan balik tekan |
| Saat hero discroll, frame hero mengecil ke kanvas yang lebih gelap (angka zoom di toolbar ikut turun dari 100% ke 88%), benda meja berpencar ke samping sesuai kedalaman, dan teks turun pelan | rasa menarik mundur kamera di kanvas Figma |
| Tiap seksi adalah frame terpisah bergaris tinta di kanvas gelap, dengan celah kanvas di antaranya; frame yang masih di bawah layar menunggu sedikit mengecil (93%), lalu sekali saja membesar penuh saat masuk layar sementara gagang seleksi Figma berkedip di keempat sudutnya. Hanya transisi CSS pada transform, tidak dihitung ulang tiap scroll | berpindah dari frame ke frame, seperti klik ke frame berikutnya, tetap ringan |
| Shortcut ala Figma: P pena, V pilih, Esc berhenti, ? daftar shortcut | alat desain yang terasa asli bagi pengguna keyboard |
| Membuka proyek: gambar proyek membesar dari kartunya sampai memenuhi layar, lalu memudar memperlihatkan halaman proyek | seperti klik dua kali sebuah frame di Figma |

Semua gerak dimatikan saat `prefers-reduced-motion` aktif (rol film jadi grid biasa, intro dilewati, coretan pena tidak memudar sampai pena ditutup, frame tidak di-zoom, proyek dibuka tanpa zoom). Di HP (di bawah 640px) benda meja menjadi satu baris yang digeser ke samping, supaya seksi Tentang tidak terdorong satu layar ke bawah. Benda hanya bisa digeser dengan mouse dan di layar minimal 1280px (lapisan meja tersembunyi di bawah itu), supaya scroll di layar sentuh tidak terganggu dan benda tidak menumpuk di tengah saat jendela diubah ukurannya.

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

## Memilih tema

Menu tema di navbar (ikon palet) menawarkan semua tema yang siap: Meja Nara, Kamar malam, Ruang gelap, dan Rak kaset & vinyl. Di layar di bawah 768px ikon yang sama tidak membuka menu: sekali tekan langsung pindah ke tema berikutnya secara berurutan, dan label tombolnya menyebut tema tujuan. Pilihan disimpan di cookie `nara-tema`; server langsung mengirim beranda tema itu dan skrip `<head>` memasang `data-tema` di `<html>`, jadi semua halaman ikut warna temanya tanpa kedip. Cara kerjanya ada di `docs/rencana-multi-tema.md`.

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
3. **Tentang dan perjalanan** (`#journey`): bio dengan kalimat pertama besar, fakta sebagai catatan berselotip, lalu tiap riwayat sebagai lembar kalender (pita kuning dengan dua lubang, tahun besar), yang terbaru dulu.
4. **Lemari sertifikat** (`#certificates`): 8 terbaru di dalam lemari bergaris papan, tiap sertifikat dengan medali kuning berisi tahunnya, lalu tautan ke semua.
5. Kontak dan footer bersama.

Jumlah buku di rak (paling banyak 10) dan piala di lemari pada adegan mengikuti jumlah karya dan sertifikat dari admin; di samping buku ada kamera, tanaman, tumpukan kaset, dan konsol game supaya rak tidak kosong. Tahun di kalender adalah tahun riwayat terbaru. Tur menempel sepanjang 340svh di desktop dan 260svh di HP, supaya lima perhentian tidak memakan lima layar penuh di HP.

### Gerak dan tujuannya

| Gerak | Tujuan |
| --- | --- |
| Senter (lingkaran terang di tengah gelap tinta 62%) pindah ke benda berikutnya, 700ms | menunjukkan seksi mana yang sedang dibicarakan kartu |
| Kartu keterangan memudar masuk 260ms saat senter pindah | isi kartu berganti tanpa terasa melompat |
| Lampu meja bisa dimatikan; irisan cahayanya hilang dan kamar di luar senter jadi lebih gelap (80%) | satu benda yang bisa dimainkan di adegan |
| Karya terangkat sedikit dari rak saat disorot, medali sertifikat miring | umpan balik bahwa bisa diklik |

Cahaya lampu dan senter berupa bentuk datar bersudut tegas, tanpa blur, glow, atau gradien. Saat `prefers-reduced-motion` aktif, senter dan kartu berpindah tanpa transisi.

## Tema: Rak kaset & vinyl (id `kaset`)

Ide: toko rekaman kecil. Beranda dibuka dengan pemutar piringan yang memutar lagu favorit dari admin, lalu karya dijajarkan sebagai sampul album di peti, tentang dan riwayat ditulis sebagai sampul belakang piringan (sisi A dan sisi B), dan sertifikat disusun sebagai kaset. Bukan tiruan toko atau label rekaman mana pun.

### Token (menimpa token Meja Nara di `[data-tema='kaset']`)

| Token | Nilai | Kontras |
| --- | --- | --- |
| `--brand` | `#14453a` (laken hijau alas piringan) | teks putih 10,8:1, `--pop` 5,5:1 |
| `--brand-deep` | `#0b2a23` | teks putih 15,3:1 |
| `--brand-soft` | `#cfe7da` | 8,3:1 di atas `--brand` |
| `--pop` | `#ffa62b` (label piringan) | tinta di atasnya 9,8:1 |
| `--sheet` | `#f5ecd7` (kertas sampul) | tinta di atasnya 16,3:1, `--ink-muted` 6,3:1 |
| `--line` | `#ddd2b8` | |

Tinta di atas hijau hanya 1,77:1, jadi tinta hanya dipakai sebagai garis benda di atas kertas atau piringan, tidak sebagai teks di atas hijau. Garis fokus memakai `--pop`.

### Tata letak beranda (`src/themes/kaset/`)

1. **Pemutar** (`#hero`): nama dan baris tetap "Siswa PPLG · SMK Wikrama Bogor" di kiri, pemutar piringan di kanan. Label piringan memuat judul lagu favorit. Tombol putar (dan piringan itu sendiri) menurunkan lengan jarum lalu memuat pemutar Spotify di bawahnya; piringan berputar hanya saat Spotify melaporkan lagu sedang diputar. Embed tidak dimuat sebelum tombol ditekan. Nama (`h1`) terlihat sejak cat pertama. Di bawah kartu lagu ada daftar lagu sisi A (A1 peti album, A2 sampul belakang, A3 rak kaset, A4 kartu permintaan) dengan jumlah isi tiap seksi; tiap baris melompat ke seksinya. Di dasar hero berjajar punggung piringan seperti dinding toko (hiasan, `aria-hidden`).
2. **Peti album** (`#portfolio`): satu album dipegang di tangan. Kiri: sampulnya, dengan piringan yang meluncur keluar ke kanan. Kanan: catatan sampul (nomor A1..An, jenis, deskripsi, masalah dan jawaban dari admin, teknologi sebagai "kredit", tautan ke cerita, demo, dan kode, tombol album sebelum dan berikutnya). Di bawahnya peti berisi semua sampul berdiri; sampul yang dipegang terangkat. Pilih dengan klik atau panah kiri dan kanan; pergantian diumumkan ke pembaca layar. Karya andalan di depan. Di HP, peti digeser ke samping.
3. **Sampul belakang** (`#journey`): satu lembar sampul dengan pita label (logo "Nara Records", nama, "direkam di Bogor"). Sisi A: bio (kalimat pertama besar, sisanya dipotong 5 baris dengan tombol "baca catatan lengkapnya" bila panjang) dan fakta dari admin. Sisi B: riwayat sebagai daftar lagu B1.., yang terbaru dulu, lalu "Instrumen": 12 teknologi yang paling sering dipakai di karya, dengan jumlah karya yang memakainya. Pita bawah: ringkasan jumlah dan kode batang yang digambar dari huruf nama.
4. **Rak kaset** (`#certificates`): 8 sertifikat terbaru menghadap depan di dua papan rak sebagai kaset (pita kuning berisi tahun, label kertas berisi judul dan penerbit, jendela pita dengan dua gulungan). Sisanya berdiri di bawah sebagai daftar punggung kaset. Semua kaset membuka lembar detail sertifikat yang sama dengan Meja Nara, lalu ada tautan ke halaman semua sertifikat.
5. **Kartu permintaan** (`#contact`): kartu kertas dengan tepi putus-putus dan cap "REQ" berisi formulir (dari, balas ke email, permintaannya). Pesan masuk ke koleksi `messages` yang sama dengan tema lain lewat `src/lib/send-message.ts`, dengan jebakan bot yang sama. Di kiri, kanal langsung dari admin (WhatsApp, email, dan seterusnya, daftar dari `contactChannels`). Status kirim, terkirim, dan gagal ditulis di kartu; bila gagal, isi tetap ada.
6. Footer bersama.

### Gerak dan tujuannya

| Gerak | Tujuan |
| --- | --- |
| Lengan jarum turun ke piringan, 600ms | menunjukkan tombol putar sudah ditekan sebelum Spotify siap |
| Piringan berputar (1,8 detik per putaran) hanya saat lagu benar-benar diputar | status lagu yang jujur |
| Sampul yang dipilih terangkat dari peti, sampul di tangan naik dan piringannya meluncur keluar (700ms) | menunjukkan album mana yang sedang dibaca catatannya |
| Gulungan kaset berputar setengah putaran saat kaset disorot | umpan balik bahwa kaset bisa dibuka |
| Punggung kaset di daftar bawah bergeser sedikit saat disorot | sama |

## Tema: Ruang gelap

Ide: kamar gelap tempat foto dicetak. Karya digantung sebagai lembar cetak di dinding, dan tiap gambar muncul pelan seperti foto yang baru dicelup cairan pengembang. Suasananya tenang, interaktif, dengan gerak sedang. Tidak ada teks kostum atau dunia fiksi.

### Token (menimpa token Meja Nara)

| Token | Nilai | Kontras |
| --- | --- | --- |
| `--brand` | `#141414` | teks putih 18,4:1 |
| `--brand-deep` | `#0a0a0a` | latar sel riwayat |
| `--brand-soft` | `#c8c4bc` | 10,6:1 di atas `--brand` |
| `--pop` | `#ff4d3d` (lampu aman merah) | 5,6:1 di atas `--brand`, tinta di atasnya 5,8:1 |
| `--tray` | `#ffb547` (lampu baki amber, baru) | 10,5:1 di atas `--brand` |
| `--fixer` | `#2dd4bf` (cairan pengembang, baru) | 9,9:1 di atas `--brand` |

Tiga lampu ini dipakai bergantian: tiap seksi, karya, fakta, riwayat, dan baris sertifikat mengisi `--accent` dengan salah satunya (lewat `toneStyle` di `darkroom/ui.tsx`). Seksi Karya memakai amber, Tentang memakai hijau kebiruan, Sertifikat memakai merah.

`--ink`, `--sheet`, `--line` dan token shadcn tidak berubah, karena kartu dan lembar cetak tetap kertas. Garis fokus berubah ke `--pop` karena garis tinta hilang di ruang gelap.

### Tata letak beranda

Halaman lain (proyek, blog, sertifikat) tetap memakai tata letak Meja Nara dengan warna gelap. Beranda punya tata letak sendiri (`src/themes/kamar-gelap/`), dimuat terpisah lewat `next/dynamic` supaya pengunjung Meja Nara tidak mengunduhnya:

1. Hero: tiga lampu dan satu baris tetap "Siswa PPLG · SMK Wikrama Bogor" (peran dari admin tidak dipakai, lihat aturan jujur), nama yang muncul per huruf, satu lembar cetak karya unggulan di kanan, dan pita film berisi gambar karya yang bergeser di belakang.
2. Dinding cetak: karya dijepit di tali, berjajar ke samping, digeser dengan scroll, tombol, atau panah keyboard.
3. Lembar kontak: tentang, fakta singkat, dan riwayat dalam grid.
4. Log sertifikat: 8 terbaru sebagai baris, lalu tautan ke semua.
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
| Pita warna di tiap kotak riwayat melebar saat disorot | umpan balik kotak aktif |
| Karya di dinding berwarna saat sampai di tengah (memakai `.develop`) | memberi tahu karya mana yang sedang dilihat |
| Lembar cetak naik sedikit saat disorot | umpan balik bahwa bisa diklik |
| Garis warna menyapu baris sertifikat saat disorot atau fokus | umpan balik baris aktif |

Semua gerak ini mati saat `prefers-reduced-motion` aktif: nama dan judul langsung tampil, pita film dan lembar cetak diam, dan garis judul langsung penuh.
