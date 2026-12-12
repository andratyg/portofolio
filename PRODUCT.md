# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Internship recruiters**: HR staff or developers at companies looking for a vocational-school (SMK) intern. They skim quickly, often on a phone, and judge whether the student builds real things.
- **Teachers and the school**: teachers at SMK Wikrama Bogor and assessors for assignments or competitions, checking the student's work and progress.
- **Fellow developers**: friends and the developer community, looking at projects and the blog.

## Product Purpose

The personal portfolio of Nara Andra Tyaga, a PPLG (Software and Game Development) student at SMK Wikrama Bogor who builds web apps with Next.js and Firebase. It shows his projects, certificates, experience and writing. It succeeds when a visitor **sends a message** (contact form, WhatsApp, email) and when they **leave remembering who Nara is**, not just a list of skills.

## Positioning

Made by the student himself, about himself. The homepage is an interactive design canvas with his own desk on it (his real interests: coding, games, photography, music), built and maintained by the person it presents. Every number and claim is real.

## Operating Context

- Content (profile, projects, certificates, experience, blog, testimonials, short links, CV) is managed by the owner from the `/admin` dashboard and stored in Firestore.
- Visitors arrive from a CV, LinkedIn, Instagram, or a shared link, on both phones and desktops.
- Visitors can choose the homepage theme from the navbar. Meja Nara is the default; more themes are planned in `docs/rencana-multi-tema.md`.

## Capabilities and Constraints

- Next.js 15 App Router, TypeScript, Tailwind, Framer Motion, Firebase. Hosted on Vercel; bun is the package manager.
- All display text is bilingual (Indonesian and English) through the language system; Indonesian is the default.
- Public pages stay light: no heavy SDKs outside `/admin`, ISR plus a memory cache for public data, and bfcache must keep working.
- The strict CSP and Trusted Types in production must not be loosened.
- Project rules and the change log live in `AGENTS.md`.

## Brand Commitments

- Name: Nara Andra Tyaga (logo "NAT"). Domain naraandratyaga.my.id.
- Voice: personal, casual, and honest. No "senior" or "expert" claims and no em dashes.
- Proprietary license: the code and the Meja Nara design may not be reused (`LICENSE`).

## Evidence on Hand

- Real projects, 17 certificates, experience, and the profile photo (`public/nara-andra-tyaga.jpg`), all from Firestore and admin.
- Favourite song: "Sekian, Terima Kasih" (Lealona, The Jeblogs), played through a Spotify embed.
- No blog posts or guestbook entries yet. No real testimonials, client numbers, or performance metrics may be invented.

## Product Principles

1. Honest over impressive: show only real work, data, and status.
2. The person, not a template: the site should feel made by Nara and remembered as him.
3. A message is the main goal: the way to contact him is always easy to reach.
4. Light and fast on every device, phones included.
5. The owner keeps control: content changes through `/admin`, not through code.

## Accessibility & Inclusion

Target WCAG AA contrast, keyboard access with a visible focus ring, touch targets of at least 44px, and every motion respecting `prefers-reduced-motion`.
