# Security Policy

## Supported Targets

Security reports are accepted for:

- **Live production site:** `https://www.naraandratyaga.my.id`
- **Repository:** the `main` branch of `andratyg/portofolio`

Older branches, forks, and preview deployments are not supported.

## Reporting a Vulnerability

**Do not open public GitHub issues or pull requests for security bugs.**

Please report vulnerabilities privately using one of these channels:

1. **GitHub Private Vulnerability Reporting (preferred):** Go to **Security -> Advisories -> Report a vulnerability** on [`andratyg/portofolio`](https://github.com/andratyg/portofolio/security).
2. **Contact form:** If private reporting on GitHub is unavailable, send a message at [`https://www.naraandratyaga.my.id/contact`](https://www.naraandratyaga.my.id/contact) to request a private channel. Do not submit exploit code or sensitive details through the form.

When reporting, include the affected URL, route, or file, clear steps to reproduce the issue, and the potential impact.

## Scope

### In Scope

Examples of issues that matter for this site:

- Authentication or admin access bypasses (`/admin`)
- Cross-site scripting (XSS), Content Security Policy (CSP), or Trusted Types bypasses
- Firestore security rule leaks or unauthorized reads/writes
- API route protection bypasses (`/api/contact`, `/api/guestbook`)
- Server-side rendering (SSR) leaks or admin token/credential exposure

### Out of Scope

The following are out of scope:

- Denial-of-service (DDoS) or rate-limit flooding
- Unverified findings from automated vulnerability scanners
- Spam submissions on public forms
- Findings on `/internal-backup` (intentional bot trap)
- Vulnerabilities in third-party services or infrastructure (Vercel, Firebase infrastructure, Spotify, Cloudflare)
- Issues that are already mitigated or documented

## Response & Safe Harbor

This is an individual student portfolio maintained by one person. Reports are reviewed and triaged on a best-effort basis, with no guaranteed response SLA. There is **no bug bounty or paid reward program**.

Good-faith security research is appreciated provided you do not access, modify, or delete data that is not yours, degrade availability for other visitors, or disclose the issue publicly before it is addressed.

---

## Ringkasan dalam Bahasa Indonesia

Kebijakan keamanan ini berlaku untuk situs produksi `https://www.naraandratyaga.my.id` dan branch `main` pada repositori `andratyg/portofolio`.

**Jangan membuat GitHub Issue publik untuk celah keamanan.** Laporkan secara privat melalui **Security -> Advisories -> Report a vulnerability** di GitHub (`andratyg/portofolio`), atau kirim pesan lewat `https://www.naraandratyaga.my.id/contact` untuk meminta jalur komunikasi privat tanpa menuliskan detail eksploit secara terbuka.

**Masuk cakupan:** bypass autentikasi/akses `/admin`, bypass XSS / CSP / Trusted Types, kebocoran aturan keamanan Firestore, bypass proteksi route API (`/api/contact`, `/api/guestbook`), serta kebocoran token SSR/admin.

**Di luar cakupan:** DDoS atau flooding rate-limit, hasil pemindai kerentanan otomatis, spam pada formulir publik, temuan pada `/internal-backup` (umpan bot yang disengaja), layanan pihak ketiga (Vercel, infrastruktur Firebase, Spotify, Cloudflare), serta isu yang sudah dimitigasi atau didokumentasikan.

Repositori ini adalah portofolio pelajar yang dikelola secara individu; laporan ditangani secara *best-effort* tanpa program *bug bounty*. Jika ada perbedaan arti, teks bahasa Inggris di atas yang berlaku.
