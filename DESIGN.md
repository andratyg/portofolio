# 🎨 DESIGN.md — Visual Direction & Systemic Design Rules
**Portfolio: Nara Andra Tyaga**  
**Role: Full-Stack Software Engineer & Product Designer**  
**Tech Stack: Next.js 15 App Router + TypeScript + Tailwind CSS + Framer Motion**

---

## 🧭 Core Identity & Personality
- **Identity**: Senior Full-Stack Engineer & Digital Craftsman with a passion for high-performance architecture, human-crafted interfaces, and zero-slop engineering.
- **Personality**: Intentional, authoritative, precise, elegant, and deeply authentic. Not a generic bootcamp portfolio or an AI template.
- **Audience**: Engineering leaders, tech founders, recruiters, and design-conscious clients seeking real expertise.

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
5. **No Fake / Placeholder Metrics**: Only display real, verifiable achievements, skills, and portfolio data from Firestore.
6. **No Rainbow Glows or Trend-Stacking**: Avoid stacking Glassmorphism + Mesh Glow + Cyber Grid + Monospace + Neon borders simultaneously.

---

## 🏛️ Theme Architecture Matrix

### 1. Theme `light` (Swiss Editorial Agency)
- **Soul**: High-end architectural publication & design agency.
- **Palette**: Paper white (`#ffffff` / `#f8fafc`), deep ink foreground (`#09090b`), slate hairline borders (`rgba(0,0,0,0.12)`), intentional blue interactive accent.
- **Typography**: Stark sans-serif display, bold weights (800-900), clean geometric proportions, generous negative space.
- **Layout**: Asymmetric editorial spreads, razor-sharp hairline borders, zero rounded pill overload.

### 2. Theme `dark` (Modern Obsidian Telemetry)
- **Soul**: High-performance developer platform (Linear, Vercel, Supabase grade).
- **Palette**: Deep slate obsidian (`#070a12` / `#0b0f19`), crisp white typography (`#f8fafc`), muted slate text (`#94a3b8`), precision cyan/emerald telemetry accents.
- **Typography**: Clean modern sans paired with focused monospace data readouts.
- **Layout**: High information density, structured specification sheets, tactile cards with deep elevation shadows.

---

## ♿ Human & Accessibility Gates
- **Contrast**: WCAG 2.2 AA compliant across all themes (normal text >= 4.5:1, large text >= 3.0:1).
- **Keyboard Navigation**: Distinct `:focus-visible` ring on all interactive elements, logical DOM tab order.
- **Touch Targets**: Minimum 44x44px interactive areas for mobile devices.
- **Localization**: 100% bilingual (`useLanguage()` hook with `id` and `en` support throughout).

