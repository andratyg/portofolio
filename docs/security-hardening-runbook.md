# Runbook Penguatan Keamanan Produksi

Panduan ini disusun sesuai urutan penerapan yang aman agar situs publik dan akses `/admin` tidak terkunci. Project Firebase yang dipakai saat ini: `studio-6743233958-ba96d` (database `(default)`).

> **Prinsip utama:** aktifkan proteksi satu per satu, verifikasi di mode monitor/non-blocking terlebih dahulu, baru paksa (*enforce*) setelah semuanya terbukti normal.

---

## 1. Firebase Authentication (Akun Admin)

Lakukan ini **paling awal** sebelum mengaktifkan `REQUIRE_ADMIN_EMAIL_VERIFIED=true` atau memakai `firestore.rules.strict`.

1. Buka **Firebase Console → Authentication → Users**.
   - Pastikan akun admin memiliki status email terverifikasi (`emailVerified: true`).
   - Jika belum, kirim email verifikasi dari aplikasi/Auth atau verifikasi akun lewat admin flow sebelum lanjut.
2. Buka **Authentication → Settings → User actions**:
   - Aktifkan **Email enumeration protection** (mencegah penyerang menebak email admin yang terdaftar).
   - Nonaktifkan **Enable create (sign-up)** jika tidak ada kebutuhan pengunjung membuat akun sendiri.
3. Buka **Authentication → Settings → Password policy**:
   - Aktifkan kebijakan kata sandi kuat (minimal 12 karakter, huruf besar, huruf kecil, angka, simbol) dengan mode **Enforce**.
4. Buka **Authentication → Settings → Multi-factor authentication (MFA / 2FA)**:
   - Aktifkan MFA (minimal SMS/TOTP) dan daftarkan perangkat admin.
5. Setelah yakin akun admin sudah `emailVerified: true`, tambahkan env var di **Vercel → Settings → Environment Variables** (Production & Preview sesuai kebutuhan):
   ```text
   REQUIRE_ADMIN_EMAIL_VERIFIED=true
   ```
6. Redeploy dan uji login ke `/admin` serta salah satu fitur AI Advisor / revalidate.

**Rollback cepat:** ubah `REQUIRE_ADMIN_EMAIL_VERIFIED=false` di Vercel lalu redeploy jika login admin tertahan.

---

## 2. Cloudflare Turnstile (Anti-Bot Formulir)

Melindungi `POST /api/contact` dan `POST /api/guestbook` dari spam otomatis tanpa CAPTCHA yang mengganggu pengguna.

1. Buka **Cloudflare Dashboard → Turnstile → Add widget**.
2. Isi konfigurasi widget:
   - **Widget name:** `naraandratyaga-forms`
   - **Hostnames:** `naraandratyaga.my.id` dan `www.naraandratyaga.my.id` (tambahkan `localhost` hanya pada widget development terpisah).
   - **Widget mode:** **Managed** (direkomendasikan) atau **Non-interactive**.
3. Salin **Site Key** dan **Secret Key**, lalu simpan di **Vercel → Environment Variables**:
   ```text
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=<site-key>
   TURNSTILE_SECRET_KEY=<secret-key>
   TURNSTILE_EXPECTED_HOSTNAMES=naraandratyaga.my.id,www.naraandratyaga.my.id
   ```
4. Redeploy. Pastikan widget Turnstile muncul di form kontak & buku tamu, lalu uji kirim 1 pesan valid dan 1 request tanpa token (harus ditolak `403`).

**Rollback cepat:** kosongkan `TURNSTILE_SECRET_KEY` (dan `NEXT_PUBLIC_TURNSTILE_SITE_KEY`) lalu redeploy; server akan otomatis melewati verifikasi Turnstile.

---

## 3. Upstash Redis (Rate Limit Terdistribusi)

Rate limiter in-memory di dalam route Vercel hanya berlaku per *instance*. Upstash Redis REST menyatukan hitungan batas request lintas seluruh instance.

1. Buat akun / login di **Upstash Console → Redis → Create Database**.
   - Pilih tier **Free**, tipe **Regional** di region terdekat dengan deployment Vercel (mis. `ap-southeast-1` / Singapura).
2. Dari tab **REST API**, salin:
   ```text
   UPSTASH_REDIS_REST_URL=https://<db>.upstash.io
   UPSTASH_REDIS_REST_TOKEN=<token>
   ```
   > Jangan pernah menambahkan awalan `NEXT_PUBLIC_` pada token Upstash.
3. Simpan kedua variabel di **Vercel → Environment Variables**, lalu redeploy.
4. Uji dengan mengirim beberapa request berturut-turut ke `/api/contact` (batas 5/menit) atau `/api/guestbook` (batas 3/10 menit) dan pastikan respons menjadi `429` secara konsisten.

---

## 4. Firebase App Check (Monitor → Enforce)

Mencegah bot memanggil API Firestore publik langsung di luar aplikasi web resmi.

1. Buka **Google Cloud / reCAPTCHA Admin** dan buat site key **reCAPTCHA Enterprise** (atau **reCAPTCHA v3**) khusus untuk domain:
   - `naraandratyaga.my.id`
   - `www.naraandratyaga.my.id`
2. Buka **Firebase Console → App Check → Apps**, daftarkan web app (`studio-6743233958-ba96d`) dengan provider yang dipilih, dan salin **Site Key**.
3. Tambahkan di **Vercel → Environment Variables**:
   ```text
   NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY=<site-key>
   NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER=v3
   ```
   *(Ganti ke `enterprise` bila memakai reCAPTCHA Enterprise.)*
4. Redeploy dan biarkan App Check berjalan dalam mode **Monitor** selama 24–72 jam.
   - Cek **App Check → APIs → Cloud Firestore** sampai mayoritas traffic sah berstatus *Verified*.
5. Setelah metrik bersih, klik **Enforce** untuk **Cloud Firestore**.
   - Catatan: berdasarkan `.github/workflows/deploy-firebase-rules.yml`, **Firebase Storage belum diaktifkan** di project ini. Aktifkan **Enforce** untuk Storage hanya setelah Storage benar-benar di-setup dan `storage.rules` ikut di-deploy.

**Rollback cepat:** matikan *Enforce* kembali ke *Monitor* di Firebase Console → App Check bila traffic publik sah sempat tertolak.

---

## 5. Firebase Service Account & Penguncian `firestore.rules.strict`

Menutup seluruh penulisan langsung pengunjung ke koleksi `messages`, `guestbook`, `shortLinks`, dan `shortLinks/*/clicks`.

### 5.1 Buat Service Account Khusus Runtime (Terpisah dari CI)

> **Penting:** jangan memakai ulang secret GitHub Actions `FIREBASE_SERVICE_ACCOUNT` (akun itu hanya punya izin deploy rules). Buat akun layanan terpisah dengan hak minimum untuk runtime Vercel.

1. Buka **Google Cloud Console → IAM & Admin → Service Accounts → Create Service Account** pada project `studio-6743233958-ba96d`.
   - Nama saran: `portfolio-runtime-admin`
   - Berikan role minimum yang dibutuhkan:
     - `Cloud Datastore User` (baca `admins/<uid>`, tulis `messages`, `guestbook`, `shortLinks`, `clicks`)
     - `Firebase Authentication Viewer` (atau role minimal untuk `accounts:lookup`)
2. Buat kunci JSON (**Keys → Add Key → Create new key → JSON**), rapikan menjadi satu baris, lalu simpan di **Vercel → Environment Variables**:
   ```text
   FIREBASE_SERVICE_ACCOUNT_JSON=<json-satu-baris>
   ```
   *(Alternatif tanpa JSON penuh: isi `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, dan opsional `FIREBASE_PROJECT_ID`.)*
3. Hapus file JSON dari komputer lokal setelah tersimpan aman di Vercel. Jangan pernah meng-commit file tersebut.

### 5.2 Migrasi Route Server ke `src/lib/firebase-admin-rest.ts`

Sebelum mengganti `firestore.rules`, migrasikan 3 titik tulis server berikut agar memakai helper Admin REST:

- `src/app/api/contact/route.ts`: ganti `saveDossierContactMessage()` ke `createFirestoreDocument('messages', { name, email, subject, message, urgency, source: 'dossier', createdAt, timestamp: new Date() })`.
- `src/app/api/guestbook/route.ts`:
  - `POST`: ganti `addDoc` ke `createFirestoreDocument('guestbook', { ..., isApproved: false })` untuk moderasi (atau `isApproved: true` jika ingin langsung tayang setelah Turnstile + rate limit).
  - `PATCH`: ganti `updateDoc(..., { claps: increment(1) })` ke `incrementFirestoreField(\`guestbook/${id}\`, 'claps', 1)`.
  - **Penting untuk moderasi:** saat ini tab Buku Tamu di `src/app/admin/page.tsx` memuat data dari `GET /api/guestbook` yang menyaring `isApproved !== false`, dan belum punya tombol setujui. Tambahkan endpoint/read admin + tombol approve sebelum mengaktifkan `isApproved: false`.
  - Bila ingin menutup baca dokumen `isApproved == false` di rules, ubah juga `fetchGuestbookEntries()` di `src/lib/server-firebase.ts` agar memakai `.where('isApproved', '==', true)`.
- `src/lib/server-shortlinks.ts`:
  - Ganti `addDoc` ke `createFirestoreDocument(\`shortLinks/${slug}/clicks\`, { ... })`.
  - Ganti `updateDoc(..., { clickCount: increment(1), lastClickedAt })` ke `incrementFirestoreField(\`shortLinks/${slug}\`, 'clickCount', 1)` (dan catat `lastClickedAt` bila tetap dibutuhkan).
- Opsional: migrasikan `src/lib/require-admin.ts` agar memakai `verifyAdminCredentials(idToken)` ketika `isFirebaseAdminConfigured()` bernilai `true`.

Redeploy dan verifikasi di log Vercel bahwa kontak, buku tamu, clap, dan klik shortlink semuanya berhasil ditulis.

### 5.3 Aktifkan `firestore.rules.strict`

1. Pastikan seluruh langkah 1–5.2 sudah aktif dan teruji di produksi.
2. Salin isi `firestore.rules.strict` ke `firestore.rules` (tambahkan juga `allow read: if resource.data.isApproved == true || isAdmin();` pada `guestbook` hanya setelah query publik memakai filter `isApproved == true`).
3. Uji dulu memakai **Firebase Console → Firestore → Rules Playground**:
   - Pengunjung tanpa login **ditolak** membuat `messages`, `guestbook`, `clicks`, dan update `shortLinks`/`guestbook`.
   - Pengunjung tanpa login **ditolak** membaca `messages`, `admins`, `adminSettings`.
   - Admin terverifikasi (`email_verified == true` dan ada di `admins/<uid>`) **diizinkan** membaca & mengelola seluruh koleksi.
   - Admin tanpa `email_verified` **ditolak**.
4. Merge ke `main` agar workflow `.github/workflows/deploy-firebase-rules.yml` otomatis men-deploy rules baru.

**Rollback cepat:** `git revert` commit perubahan `firestore.rules` dan push ke `main` agar rules sebelumnya ter-deploy ulang.

---

## 6. Vercel Firewall / WAF & Proteksi Bot

Menahan flood dan scanner sebelum menyentuh Serverless Function atau kuota Redis/Turnstile.

1. Buka **Vercel Dashboard → Project → Firewall → Configure**.
2. Aktifkan **Attack Challenge Mode** saat terjadi lonjakan serangan, atau biarkan **Bot Protection** menyala untuk memfilter traffic otomatis berbahaya tanpa mengganggu Googlebot/Bingbot.
3. Tambahkan **Custom Rules (Rate Limiting)** minimal berikut (gunakan action **Rate Limit** / **Challenge** lalu pantau di tab **Logs**):
   - **`POST /api/contact`**: maks ~10 req / 1 menit per IP → `Challenge` atau `429`.
   - **`POST` / `PATCH /api/guestbook`**: maks ~30 req / 1 menit per IP → `429`.
   - **`/internal-backup`** dan path jebakan (`/.env`, `/.git/*`, `/wp-login.php`, `/wp-admin*`, `/phpmyadmin*`): maks ~5 req / 1 menit per IP → `Deny (403)` atau arahkan ke log saja bila ingin tetap mencatat bot trap.
4. Evaluasi log Firewall mingguan:
   - Pastikan crawler pencarian sah (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`) tidak terkena false positive.
   - Jika ada ASN/IP tunggal terus memindai path jebakan, tambahkan aturan **Deny** sementara.
5. Gunakan **Vercel Deployment Protection** pada preview branch bila preview URL tidak perlu dibuka untuk umum.
