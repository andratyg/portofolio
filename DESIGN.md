# DESIGN.md: Arah Visual Portofolio

**Pemilik**: Nara Andra Tyaga, siswa PPLG SMK Wikrama Bogor, web developer.
**Stack**: Next.js 15 App Router, TypeScript, Tailwind CSS, Framer Motion.
**Status**: satu tema, "Meja Nara". Dipilih pemilik pada 29 November 2026, menggantikan tema angkot.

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
| Judul seksi naik kata per kata, catatan tulisan tangan "ditulis" dari kiri | ritme saat masuk seksi baru |
| Hover berbeda per jenis benda: garis hover Figma di judul, label navbar bergulir, sproket film berjalan, badge achievement berkilat, garis scrub di baris playlist, keycap terangkat | tiap benda punya reaksi sendiri |
| Klik kamera = blitz, bunyi rana, dan polaroid salah satu karya keluar dari kamera lalu "dicuci"; klik HP = skor game bertambah | momen kecil yang bisa dimainkan, sekaligus jalan pintas ke karya |
| Foto karya "dicuci": dari abu-abu ke berwarna saat masuk layar; di desktop rol film menempel dan bergeser ke samping mengikuti scroll | motif fotografi dan film, memandu mata ke karya |
| Bilah progres playlist terisi mengikuti scroll | menunjukkan urutan waktu riwayat |
| Badge achievement terbuka (gembok jadi piala) saat masuk layar, sertifikat terbaru meluncur seperti notifikasi game | motif game, menyorot sertifikat terbaru |
| Gelembung obrolan muncul saat pesan dikirim | memastikan pesan benar-benar berangkat |
| Keycap turun saat ditekan | umpan balik tekan |
| Saat hero discroll, frame hero mengecil ke kanvas yang lebih gelap (angka zoom di toolbar ikut turun dari 100% ke 88%), benda meja berpencar ke samping sesuai kedalaman, dan teks turun pelan | rasa menarik mundur kamera di kanvas Figma |
| Tiap seksi masuk sebagai frame yang mengecil (90%) dengan garis tinta, lalu membesar penuh saat judulnya sampai seperlima atas layar | berpindah dari frame ke frame, seperti zoom ke frame berikutnya |
| Shortcut ala Figma: P pena, V pilih, Esc berhenti, ? daftar shortcut | alat desain yang terasa asli bagi pengguna keyboard |
| Membuka proyek: gambar proyek membesar dari kartunya sampai memenuhi layar, lalu memudar memperlihatkan halaman proyek | seperti klik dua kali sebuah frame di Figma |

Semua gerak dimatikan saat `prefers-reduced-motion` aktif (rol film jadi grid biasa, intro dilewati, coretan pena tidak memudar sampai pena ditutup, frame tidak di-zoom, proyek dibuka tanpa zoom). Benda hanya bisa digeser dengan mouse dan di layar minimal 1280px (lapisan meja tersembunyi di bawah itu), supaya scroll di layar sentuh tidak terganggu dan benda tidak menumpuk di tengah saat jendela diubah ukurannya.

## Aksesibilitas

- Kontras WCAG 2.2 AA (tabel token di atas).
- Fokus terlihat: garis tinta 3px dengan jarak 2px (3,3:1 di atas biru, 18:1 di atas kartu).
- Target sentuh minimal 44x44px.
- Benda meja yang hanya hiasan diberi `aria-hidden`; yang bisa diklik adalah `<button>` berlabel.
- Dwibahasa ID/EN lewat `useLanguage()`.
- Tidak ada em dash.

## Tema kedua: Ruang gelap

Tombol tema di navbar (ikon pena atau aperture) mengganti seluruh situs antara Meja Nara dan Ruang gelap. Pilihan disimpan di `localStorage` (`nara-tema`) dan dipasang sebagai `data-site-theme` di `<html>` sebelum halaman tampil, jadi tidak ada kedip tema yang salah.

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

Halaman lain (proyek, blog, sertifikat) tetap memakai tata letak Meja Nara dengan warna gelap. Beranda punya tata letak sendiri (`src/components/darkroom/`), dimuat terpisah lewat `next/dynamic` supaya pengunjung Meja Nara tidak mengunduhnya:

1. Hero: tiga lampu dan peran, nama yang muncul per huruf, satu lembar cetak karya unggulan di kanan, dan pita film berisi gambar karya yang bergeser di belakang.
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
| Ganti tema memudar silang (View Transition) | perpindahan tema tidak terasa melompat |

Semua gerak ini mati saat `prefers-reduced-motion` aktif: nama dan judul langsung tampil, pita film dan lembar cetak diam, garis judul langsung penuh, dan ganti tema terjadi tanpa transisi.
