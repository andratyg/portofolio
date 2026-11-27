# 🎨 DESIGN.md — Visual Direction & Systemic Design Rules
**Portfolio: Nara Andra Tyaga**  
**Role: Siswa PPLG SMK Wikrama Bogor & Web Developer**  
**Tech Stack: Next.js 15 App Router + TypeScript + Tailwind CSS + Framer Motion**

---

## 🧭 Core Identity & Personality
- **Identity**: Student in Software Engineering (PPLG) at SMK Wikrama Bogor who builds web apps with Next.js, TypeScript, and Firebase. Real shipped work (for example FINGO) and Dicoding certificates are the proof, not titles.
- **Personality**: Honest about level, curious, careful with details. Shows work in progress and what was learned instead of claiming seniority.
- **Audience**: Internship recruiters, teachers and mentors, and small clients looking for a junior web developer.
- **Honesty rule**: never describe the owner as "senior", never show a number the owner did not enter in `/admin`, and never present an unmeasured score (Lighthouse, Core Web Vitals) as a result.

---

## 🎛️ Antislop Dials
- **ENERGY: 3 (High / Impactful)**
  - Confident typography scales (`clamp(2.75rem, 7vw, 6.5rem)` for primary hero displays).
  - High-contrast visual anchors, distinctive focal points, and clear hierarchical tension.
  - Zero sterile flat defaults; rich atmospheric backdrops that match each theme's soul.

- **RHYTHM: 3 (Dynamic & Varied / Asymmetric Editorial)**
  - Break free from monotonous templates: no repetitive "centered title + subtitle + 3-card grid" in every section.
  - No cookie-cutter Bento Grids copy-pasted across themes. Sections alternate between wide editorial spreads, asymmetric splits, and structured data matrices.
  - Dynamic spacing cadence: generous breathing room between major narrative blocks and compact density in telemetry/specifications.

- **MOTION: 2 (Subtle & Purposeful)**
  - All transitions use natural cubic-bezier curves (`cubic-bezier(0.16, 1, 0.3, 1)`).
  - Micro-interactions on interactive elements only (buttons, cards, links).
  - Zero CLS (Cumulative Layout Shift = 0.000) and zero unneeded CPU/GPU drag.

---

## 🚫 Forbidden AI-Slop Patterns (Anti-Slop Hard Gates)
1. **No Robotic Labels**: Strictly avoid prepending or appending arbitrary `// SECTION 01`, `ARCHIVE //`, or `STATUS //` to headings and badges.
2. **No Em Dashes (`—`)**: Use clean typographic slashes (`/`), colons, or natural sentence structures.
3. **No Cookie-Cutter Bento Boxes**: Each theme must define its own layout rhythm tailored to its concept.
4. **No Generic Zig-Zag Alternating Timelines**: Use clean vertical milestone spines or chronological resume indices with aligned reading flow.
5. **No Fake / Placeholder Metrics**: Only display real, verifiable achievements, skills, and portfolio data from Firestore. No hardcoded fallback numbers: an empty stat is hidden.
6. **No Rainbow Glows or Trend-Stacking**: Avoid stacking Glassmorphism + Mesh Glow + Cyber Grid + Monospace + Neon borders simultaneously.

---

## 🏛️ Theme Architecture Matrix

### 1. Theme `light` (Sunlit Coastal Ocean Sanctuary)
- **Soul**: Daytime sunlit coastal voyage diving smoothly into tranquil cerulean ocean waters, cobalt 3D showcase cards, and coral-rose interactive actions.
- **Palette**: Daylight coastal sky (`#f4f9fe` / `#ffffff`), maritime navy typography (`#0f1f38` / `#3d5678`), ocean cerulean waters (`#0f5ba8` / `#14478e`), cobalt deck cards (`#2842a8` / `#192970`), and accessible coral-rose interactive accents (`#d13252` / `#c82848`).
- **Typography**: Commanding geometric display headings paired with crisp, legible sans-serif copy exceeding WCAG 2.2 AA contrast.
- **Layout**: Full-bleed daytime coastal hero (`light-coastal-hero.webp`) with `useScroll` underwater dive parallax, sunlit cerulean ocean statement & telemetry (`About`/`Stats`/`TechStack` with Anime.js diagonal sunbeams & rising bubbles), continuous gliding horizontal 3-card cobalt carousel (`LightOceanDeckStage` matching the Origin reference), and calm coastal daylight credentials, timeline, and correspondence sections (`#f4f9fe`).

### 2. Theme `dark` (Nocturnal Twilight Sanctuary)
- **Soul**: Atmospheric twilight mountain shrine showcase with beveled plum-indigo card decks, rose-amber crystal corner gems, and matte periwinkle info plates.
- **Palette**: Deep nocturnal obsidian-plum (`#0e0a1a` / `#17112b`), luminous white display typography (`#f7f5fc`), soft lavender-mist copy (`#b5acd1`), matte periwinkle card info plates (`#d7d3f5` with `#160e2e` ink), muted twilight violet bevel frames (`#6d59b8`), rose-magenta (`#b83868`), and warm amber lantern highlights (`#f59e0b`).
- **Typography**: Commanding uppercase geometric display headings paired with clean readable sans-serif narrative copy.
- **Layout**: Full-bleed twilight hero backdrop with `useScroll` parallax & Anime.js floating sakura petals/embers, asymmetric narrative + candlelit portrait split, interactive 3-card beveled focal deck (`DarkFocalDeckStage` with true `rotateY` 3D flip reveal, recessed stage shelf, `TwilightCardCrestSVG` flanks, corner crystal gems, and `Previous`/`Next` controls), and scroll-parallax beveled skill summon showcase.

### 3. Theme `bogor` (Nocturnal Bogor Rain Sanctuary)
- **Soul**: Atmospheric obsidian rainforest showcase inspired by Bogor misty peaks (Gunung Salak, Kebun Raya, Tugu Kujang) featuring a 1:1 top-anchored sliding scenic curtain reveal (`Bogor.`), 5 vertical portrait strip index cards spelling `B O G O R`, and stark mist-white monumental typography.
- **Palette**: Pitch obsidian forest canvas (`#060907` / `#0d130f`), stark mist-white typography (`#f2f6f3`), soft silver-sage copy (`#9eb2a4`), and crisp canopy emerald accents (`#34d399` / `#6ee7b7`).
- **Typography**: Crisp geometric sans-serif headings (`Outfit` / `Plus Jakarta Sans`) paired with tabular editorial numerals (`01 / 05`).
- **Layout**: Dual-state interactive Hero (`BogorHero`) switching with a synchronized downward curtain pull (`height: 124px -> 100%`), riding top-to-bottom counter/social HUD, staggered Anime.js strip reveal, and continuous obsidian architectural sections (`About`, `Stats`, `Portfolio`, `TechStack`, `Certificates`, `Timeline`, `Testimonials`, `Contact`, `Footer`).

---

## ♿ Human & Accessibility Gates
- **Contrast**: WCAG 2.2 AA compliant across all themes (normal text >= 4.5:1, large text >= 3.0:1).
- **Keyboard Navigation**: Distinct `:focus-visible` ring on all interactive elements, logical DOM tab order.
- **Touch Targets**: Minimum 44x44px interactive areas for mobile devices.
- **Localization**: 100% bilingual (`useLanguage()` hook with `id` and `en` support throughout).

