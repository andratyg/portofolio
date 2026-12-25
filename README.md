# Nara Andra Tyaga — Personal Portfolio

Portofolio digital pribadi **Nara Andra Tyaga**, siswa PPLG di SMK Wikrama Bogor, dibangun dengan Next.js 15 App Router, TypeScript, Tailwind CSS, dan Firebase. Dirancang dengan rendering SSR/ISR, multi-tema interaktif, keamanan berlapis, serta dukungan dwibahasa (Indonesia / English).

🌐 **Live:** [www.naraandratyaga.my.id](https://www.naraandratyaga.my.id)

---

## 🏛️ Tech Stack

| Layer | Teknologi |
|---|---|
| **Framework** | Next.js 15 (`^15.5.29`, App Router, Server Components, ISR) |
| **Language** | TypeScript (`ES2022` target) |
| **Styling & UI** | Tailwind CSS, Radix UI / ShadCN UI, Lucide Icons, Devicon/Simple Icons SVG |
| **Animasi** | Framer Motion (`LazyMotion`), Lenis, Anime.js |
| **Database & Auth** | Firebase Firestore (Client SDK + server-side Web Crypto REST via `firebase-admin-rest.ts`), Firebase Auth (lazy-loaded di `/admin`) |
| **AI (Admin)** | Google Gemini via Genkit (`@genkit-ai/google-genai`) + prompt guard |
| **Anti-Bot & Rate Limit** | Cloudflare Turnstile, Upstash Redis REST (fallback in-memory), Firebase App Check (`reCAPTCHA v3` / `Enterprise`) |
| **Testing** | Vitest + `fast-check` |
| **Hosting & Analytics** | Vercel (Analytics & Speed Insights) / Firebase App Hosting |

---

## 🎨 Multi-Tema Beranda

Pengunjung dapat mengganti tampilan beranda melalui pemilih tema di Navbar (disimpan di cookie `nara-tema` dan direwrite via middleware agar `/` tetap kanonik):

| ID Tema | Nama | Deskripsi |
|---|---|---|
| `meja` *(default)* | **Meja Nara** | Kanvas desain biru dengan meja kerja interaktif |
| `malam` | **Kamar malam** | Tampilan malam hari dengan efek sorot senter |
| `kamar-gelap` | **Ruang gelap** | Galeri karya bergaya cetakan foto kamar gelap |
| `kaset` | **Taman Nara** | Teras kafe 3D di Bogor: benda di meja bisa diperiksa, terasnya bisa dijelajahi, dan tiap papan membuka satu bagian portofolio |

---

## 📄 Halaman & Rute

| Route | Tipe | Keterangan |
|---|---|---|
| `/` | Server Component + ISR (`300s`) | Beranda sesuai tema aktif (default `Meja Nara`, rewrite via middleware) |
| `/tema/malam`, `/tema/kamar-gelap`, `/tema/kaset` | Static + ISR (`300s`) | Target rewrite internal, satu halaman per tema supaya pengunjung hanya mengunduh tema yang dipilih |
| `/projects` | Server Component + ISR (`300s`) | Daftar proyek dari Firestore |
| `/projects/[slug]` | Dynamic Server Component | Detail & studi kasus proyek |
| `/certificates` | Server Component + ISR (`300s`) | Koleksi sertifikat dan pencarian/filter |
| `/certificates/[id]` | Dynamic Server Component | Halaman detail kredensial sertifikat |
| `/experience` | Server Component + ISR (`300s`) | Riwayat pendidikan dan pengalaman |
| `/about` | Server Component + ISR (`300s`) | Profil dan latar belakang |
| `/resume` | Server Component + ISR (`60s`) | Curriculum Vitae / Resume format ATS siap cetak & ekspor PDF |
| `/guestbook` | Server Component + ISR (`60s`) | Buku tamu digital publik dengan moderasi dan clap counter |
| `/blog` | Server Component + ISR (`300s`) | Daftar artikel teknis dengan filter kategori/tag |
| `/blog/[slug]` | Dynamic Server Component | Detail artikel dengan code block parser & artikel terkait |
| `/contact` | Server Component | Formulir kontak dengan Turnstile & rate limit |
| `/l/[slug]` | Dynamic Server Component | Short link interstitial & statistik klik (bot tidak dihitung) |
| `/privacy`, `/terms` | Server Component | Kebijakan privasi dan syarat & ketentuan |
| `/dossier` | Server Component (`noindex`) | Arsip tampilan dossier interaktif |
| `/admin`, `/admin/login` | Client Component (`noindex`) | Dashboard admin (Firebase Auth + verifikasi admin Firestore) |
| `/api/contact`, `/api/guestbook` | Route Handlers | Endpoint terproteksi Turnstile, `api-guard`, dan Upstash rate limiter |
| `/api/public-data`, `/api/og`, `/feed.xml` | Route Handlers | JSON data publik (ISR `300s`), generator gambar OG, dan RSS feed |
| `/internal-backup` | Route Handler (`noindex`) | Decoy / bot-trap untuk pemindai path sensitif (`/.env`, `/.git`, dll.) |

---

## ✨ Fitur Utama

### Publik
- **Bilingual (ID/EN):** Konten dan UI tersedia dalam Bahasa Indonesia dan English secara real-time.
- **Resume ATS (`/resume`):** Tampilan CV standar ATS yang menarik data profil, pengalaman, proyek, sertifikat, dan skill langsung dari Firestore.
- **Buku Tamu Digital (`/guestbook`):** Pengunjung dapat meninggalkan catatan yang dimoderasi admin dan memberi clap.
- **URL Shortener (`/l/[slug]`):** Halaman pratinjau tautan pendek dengan pelacakan klik tanpa menyimpan IP dan filter bot.
- **Tech Stack SVG:** Ikon merek resmi Devicon/Simple Icons di [`src/components/common/tech-brand-svgs.tsx`](./src/components/common/tech-brand-svgs.tsx) dengan `React.useId()` agar ID gradien tidak bertabrakan.

### Admin Dashboard (`/admin`)
- **AI Content Studio (Genkit + Gemini):** Auto-terjemahan ID ↔ EN, generator deskripsi proyek/sertifikat, dan AI Portfolio Advisor dengan audit kelengkapan data.
- **Manajemen Konten Lengkap:** CRUD Proyek, Sertifikat, Pengalaman, Testimonial, Tech Skills (dengan pratinjau `SkillIcon`), Blog, Short Links, profil Resume ATS, dan moderasi Buku Tamu (`isApproved`).
- **Keamanan Admin:** Dialog konfirmasi hapus (`AlertDialog`), validasi token ID via `firebase-admin-rest.ts`, serta tombol `Verifikasi Email` bila akun admin belum terverifikasi.
- **Backup/Restore:** Export dan Import data portofolio dalam format JSON.

---

## ⚡ Optimasi Performa

- **Lazy Firebase Auth:** SDK Auth tidak dimuat di halaman publik, hanya di `/admin`.
- **bfcache-friendly:** Halaman publik memakai one-time fetch (`getDocs`/`getDoc`) + cache memori alih-alih listener WebSocket `onSnapshot`.
- **SSR/ISR:** Konten utama sudah ada di HTML awal untuk Googlebot, pembaca layar, dan previewer tautan.
- **Aset & Bundle:** `optimizePackageImports` di `next.config.ts`, `ES2022` target di `tsconfig.json`, `loading="lazy"` di bawah lipatan, dan `prefers-reduced-motion` pada animasi.

---

## 🔒 Keamanan

- **CSP & Trusted Types:** Header `Content-Security-Policy` ketat di production dengan `require-trusted-types-for 'script'` dan policy `default` fail-closed (termasuk allowlist eksak untuk viewport Radix UI serta origin Turnstile dan reCAPTCHA).
- **Header Keamanan Global:** `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy: same-origin` (override `cross-origin` pada `/api/og`), `X-Permitted-Cross-Domain-Policies: none`, dan `X-Robots-Tag: noindex, nofollow` pada `/admin`.
- **Proteksi API & Middleware:**
  - Normalisasi path & blokir `405` untuk method yang tidak diizinkan pada `/api/contact` dan `/api/guestbook`.
  - Validasi `Origin`, `Sec-Fetch-Site`, `Content-Type: application/json`, dan batas ukuran payload `16 KB` (`src/lib/api-guard.ts`).
  - Cloudflare Turnstile (`src/lib/turnstile.ts`) & Upstash Redis REST distributed rate limit (`src/lib/rate-limit.ts`).
  - Pemblokiran `403` crawler pelatihan AI (`src/lib/crawler-block.ts`) dan decoy `/internal-backup` (`src/lib/bot-trap.ts`).
- **Firestore & App Check:** Rules DBAC ketat di `firestore.rules` (template di `firestore.rules.strict`), integrasi Firebase App Check (`src/lib/firebase-appcheck.ts`), pembacaan SSR via `firebase-admin-rest.ts`, dan prompt injection guard (`src/ai/prompt-guard.ts`).

Template konfigurasi variabel keamanan tersedia di [`.env.security.example`](./.env.security.example).

---

## 🛠️ Development & Testing

```bash
# Install dependencies (direkomendasikan bun)
bun install

# Jalankan server development (port 9002)
bun run dev

# Cek tipe TypeScript
bun run typecheck

# Jalankan seluruh test (Vitest)
bun test

# Lint
bun run lint

# Build production
bun run build
```

### Environment Variables

Salin template dari [`.env.security.example`](./.env.security.example) ke `.env.local` (atau atur di Vercel Environment Variables) untuk mengaktifkan fitur keamanan opsional:

- **Cloudflare Turnstile:** `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_EXPECTED_HOSTNAMES`
- **Upstash Redis REST:** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- **Firebase App Check:** `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY`, `NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER`
- **Firebase Admin REST:** `FIREBASE_SERVICE_ACCOUNT_JSON` (atau `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`)
- **Admin Gate:** `REQUIRE_ADMIN_EMAIL_VERIFIED`

---

## 📁 Struktur Folder Penting

```text
src/
├── ai/                     # Genkit config, flows Gemini, dan prompt-guard
├── app/                    # Next.js App Router pages, API routes, OG, RSS, sitemap
├── components/
│   ├── admin/              # Panel admin & AIAdvisorPanel
│   ├── common/             # SkillIcon, tech-brand-svgs, komponen bersama
│   ├── guestbook/          # Komponen Buku Tamu
│   ├── layout/             # Navbar, Footer, SplashScreen
│   ├── providers/          # LanguageContext, ThemeContext, SecurityProvider, dll.
│   ├── resume/             # Tampilan Resume ATS
│   ├── sections/           # Komponen seksi halaman
│   ├── security/           # TurnstileField
│   └── site/               # Komponen halaman legal, tema, & utilitas situs
├── firebase/               # Inisialisasi client SDK (lazy auth & App Check)
├── lib/                    # Server data fetch, shortlinks, security guards, validators
├── stores/                 # ProjectStore & ContentStore
├── themes/                 # Tema beranda (meja, malam, kamar-gelap, kaset)
└── __tests__/              # Unit & property-based tests (Vitest + fast-check)
```

---

## 🤖 AI Agent Guidelines

Lihat [`AGENTS.md`](./AGENTS.md) untuk aturan kerja AI agent dan catatan perubahan historis.

---

## 📜 Lisensi (Multi-Lisensi)

Repositori ini menggunakan skema **multi-lisensi berlapis** untuk melindungi karya portofolio sekaligus tetap berbagi utilitas kode generik dan dokumentasi:

| Berkas Lisensi | Jenis Lisensi | Cakupan |
|---|---|---|
| [`LICENSE`](./LICENSE) | **Proprietary (All Rights Reserved)** | Seluruh situs portofolio, arsitektur aplikasi, identitas pribadi, foto, data CV/sertifikat, serta desain 4 tema visual (`Meja Nara`, `Kamar malam`, `Ruang gelap`, `Rak kaset & vinyl`). Melarang salin-pasang sebagai portofolio orang lain dan melarang pelatihan model AI. |
| [`LICENSE-CODE`](./LICENSE-CODE) | **MIT License** *(dual-licensed: MIT OR GPL-3.0)* | Opsi permisif untuk 10 utilitas generik dan helper keamanan di `src/lib/*` (`rate-limit.ts`, `api-guard.ts`, `bot-trap.ts`, `crawler-block.ts`, `turnstile.ts`, `firebase-appcheck.ts`, `firebase-admin-rest.ts`, `json-ld.ts`, `utils.ts`, `validators.ts`). |
| [`LICENSE-GPL-3.0`](./LICENSE-GPL-3.0) | **GPL-3.0** *(dual-licensed: MIT OR GPL-3.0)* | Opsi copyleft untuk 10 utilitas generik dan helper keamanan yang sama di `src/lib/*`. Tidak mencakup foto pribadi, data CV/sertifikat, desain tema, kloning portofolio, atau pelatihan AI (tetap tunduk pada `LICENSE` utama). |
| [`LICENSE-CONTENT`](./LICENSE-CONTENT) | **CC BY-NC-ND 4.0** | Artikel blog teknis dan dokumentasi markdown teknis (`README.md` dan panduan di `docs/`), boleh dibagikan non-komersial dengan kredit tanpa modifikasi dan tidak untuk pelatihan AI. |
| [`THIRD-PARTY-LICENSES.md`](./THIRD-PARTY-LICENSES.md) | **Third-Party Attributions** | Ringkasan lisensi paket npm (`package.json`), font Google (`SIL OFL 1.1`), dan ikon SVG merek (`Devicon` MIT & `Simple Icons` CC0 1.0). |

Permintaan izin penggunaan di luar cakupan di atas dapat diajukan melalui [naraandratyaga.my.id/contact](https://www.naraandratyaga.my.id/contact).

---

*Built by Nara Andra Tyaga.*
