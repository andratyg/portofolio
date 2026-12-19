# Third-Party Licenses & Attributions

This portfolio repository uses open-source packages, fonts, and brand icon assets created by third parties. Each third-party component remains subject to its own license terms.

---

## 1. Core Frameworks & Libraries (`package.json`)

| Package | License | Purpose |
|---|---|---|
| `next` | MIT | React framework, App Router, SSR/ISR, Image Optimization |
| `react`, `react-dom` | MIT | UI rendering library |
| `typescript` | Apache-2.0 | Static type checking |
| `tailwindcss`, `tailwindcss-animate` | MIT | Utility-first CSS framework & animation utilities |
| `@radix-ui/*` (via ShadCN UI) | MIT | Accessible headless UI primitives |
| `lucide-react` | ISC | General UI iconography |
| `framer-motion` | MIT | Motion & layout animations (`LazyMotion`) |
| `lenis` | MIT | Smooth scrolling |
| `animejs` | MIT | Procedural animations |
| `zustand` | MIT | Client state management |
| `react-hook-form`, `@hookform/resolvers`, `zod` | MIT | Form state and schema validation |
| `recharts` | MIT | Admin analytics charts |
| `embla-carousel-react`, `embla-carousel-autoplay` | MIT | Carousel primitives |
| `date-fns`, `clsx`, `tailwind-merge`, `class-variance-authority` | MIT / ISC | Date formatting & class utilities |
| `firebase` | Apache-2.0 | Firestore, Authentication, Storage, App Check client SDKs |
| `genkit`, `@genkit-ai/google-genai` | Apache-2.0 | Gemini AI integration for admin content workflows |
| `@vercel/analytics`, `@vercel/speed-insights` | MPL-2.0 / Apache-2.0 | Privacy-friendly analytics & Core Web Vitals |
| `vitest`, `fast-check`, `@vitejs/plugin-react` | MIT | Unit & property-based test runner |

For exact package versions and full dependency metadata, refer to [`package.json`](./package.json) and `node_modules/<package>/LICENSE`.

---

## 2. Tech Stack Brand SVG Icons

Tech stack brand logos in [`src/components/common/tech-brand-svgs.tsx`](./src/components/common/tech-brand-svgs.tsx) incorporate official brand SVG paths sourced from:

- **Devicon** (`MIT License`) — https://devicon.dev
- **Simple Icons** (`CC0 1.0 Universal`) — https://simpleicons.org

All brand trademarks belong to their respective owners and are used solely to represent technologies used in portfolio projects.

---

## 3. Fonts

Loaded via `next/font/google` in [`src/app/layout.tsx`](./src/app/layout.tsx):

- **Plus Jakarta Sans** — SIL Open Font License 1.1 (OFL-1.1)
- **Bricolage Grotesque** — SIL Open Font License 1.1 (OFL-1.1)
- **Caveat** — SIL Open Font License 1.1 (OFL-1.1)
