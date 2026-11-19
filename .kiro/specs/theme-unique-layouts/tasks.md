# Implementation Plan: Theme-Unique Layouts & Signature Experiences

## Overview

Rencana implementasi memecah perancangan tata letak dan pengalaman unik per tema menjadi langkah bertahap.
- **Fase 1 (Selesai)**: `light` (Editorial Atlas Layout) & `dark` (Developer Workspace Layout) dengan navigasi rail, struktur section unik, dan interaktivitas mandiri.
- **Fase 2**: Penambahan arketipe layout unik untuk sisa tema (`liquid`, `catppuccin`, `sunset`, `ramadan`, `imlek`, `natal`), optimasi Zero-CLS, aksesibilitas, dan verifikasi kualitas penuh.

---

## Tasks

- [x] 1. Foundation: Theme Layout Engine & Type System
  - [x] 1.1 Ekstensi hook `src/hooks/use-theme-layout.ts` dengan utility capabilities helper
  - [x] 1.2 Export types di `src/types/theme-layout.ts`
  - [x] 1.3 Pemisahan layout arsitektur di `src/components/layout/`

- [x] 2. Phase 1 Layouts: Editorial Atlas (`light`) & Developer Workspace (`dark`)
  - [x] 2.1 Buat `src/components/layout/EditorialAtlasLayout.tsx`:
    - Vertical chapter rail navigation (desktop)
    - Chapter ordering with emphasis on Portfolio spread
    - IntersectionObserver-driven active chapter indicator
  - [x] 2.2 Buat `src/components/layout/WorkspaceLayout.tsx`:
    - Command rail sidebar dengan shortcut keyboard `Alt+1..9`
    - Panel toggle (expand/collapse)
    - Developer workspace metaphor dengan section badges
  - [x] 2.3 Integrasi dispatch di `src/components/layout/ThemeAdaptiveHome.tsx`:
    - `light` → `EditorialAtlasLayout`
    - `dark` → `WorkspaceLayout`
    - `dossier` → `DossierInteractiveDeck`
    - Fallback → Standard full page layout

- [x] 3. Quality Verification (Phase 1)
  - [x] 3.1 Typecheck via `npm run typecheck` (0 errors)
  - [x] 3.2 Vitest unit tests (30/30 passed)
  - [x] 3.3 Next.js production build (`npm run build`) sukses 23/23 rute
  - [x] 3.4 Dokumentasi perubahan di `AGENTS.md`

- [ ] 4. Implement Liquid Glass Theme Archetypes (Theme 3)
  - [ ] 4.1 Implement Spatial VisionOS Hero layout with specular highlight and Dynamic Island
    - Build squircle frosted glass panels with specular highlight reflections and pinned Dynamic Island header in `src/components/theme-archetypes/hero/SpatialHero.tsx`
    - _Requirements: 4.1_
  - [ ] 4.2 Implement Spatial Vision Bento cards with Apple-style rounded squircle and 3D mouse tilt
    - Construct Bento cards with `rounded-3xl` to `rounded-[2.5rem]` and interactive mouse-tracking 3D tilt in `src/components/theme-archetypes/about/SpatialVisionBento.tsx`
    - _Requirements: 4.2_
  - [ ] 4.3 Implement Spatial Project Card with frosted translucent action buttons and glass sheen
    - Create floating spatial cards with frosted translucent CTA buttons and glass sheen effects in `src/components/theme-archetypes/portfolio/SpatialProjectCard.tsx`
    - _Requirements: 4.3_
  - [ ] 4.4 Implement Spatial Notification Timeline as stacked iOS notification cards
    - Render experience milestones as floating iOS notification center cards with spring physics in `src/components/theme-archetypes/timeline/SpatialNotificationTimeline.tsx`
    - _Requirements: 4.4_
  - [ ] 4.5 Implement App Store icon grid TechStack visualizer with magnification effect
    - Arrange technologies into an App Store icon grid with fluid icon magnification on hover in `src/components/theme-archetypes/tech-stack/SpatialSquircleVisualizer.tsx`
    - _Requirements: 4.5_
  - [ ]* 4.6 Write unit tests for Liquid Glass archetype components
    - Add unit tests verifying rendering, DOM structure, and accessibility attributes for Liquid Glass components
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 5. Implement Catppuccin Mocha Theme Archetypes (Theme 4)
  - [ ] 5.1 Implement Open Journal Hero layout with two-page diary and taped polaroid frame
    - Render two-page diary layout with serif typography and polaroid photo framing taped with washi tape in `src/components/theme-archetypes/hero/JournalHero.tsx`
    - _Requirements: 5.1_
  - [ ] 5.2 Implement Journal Scrapbook Bento with organic rotations and postal stamp badges
    - Arrange cards with subtle organic rotations, linen paper texture styling, and postal stamp badges in `src/components/theme-archetypes/about/JournalScrapbookBento.tsx`
    - _Requirements: 5.2_
  - [ ] 5.3 Implement Artisan Recipe and Workshop Brief Project Card with stitched seam borders
    - Build recipe-card-style showcase with stitched border styling and warm earth tones in `src/components/theme-archetypes/portfolio/JournalProjectCard.tsx`
    - _Requirements: 5.3_
  - [ ] 5.4 Implement Vintage Bookmark Ribbon Timeline with embossed paper tags
    - Construct milestone timeline using vintage bookmark ribbon visuals tied to embossed paper tags in `src/components/theme-archetypes/timeline/JournalRibbonTimeline.tsx`
    - _Requirements: 5.4_
  - [ ] 5.5 Implement Café Coaster and Wooden Stamp TechStack visualizer
    - Build round coaster pills and wooden stamp badges for tech stack items in `src/components/theme-archetypes/tech-stack/JournalCoasterVisualizer.tsx`
    - _Requirements: 5.5_
  - [ ]* 5.6 Write unit tests for Catppuccin Journal archetype components
    - Add unit tests verifying component rendering and theme-specific class bindings
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 6. Implement Sunset Beach Theme Archetypes (Theme 5)
  - [ ] 6.1 Implement Panoramic Horizon Hero with palm silhouettes and surfboard deck
    - Build panoramic horizon layout with upper sunset gradient, palm silhouettes, and floating surfboard deck in `src/components/theme-archetypes/hero/CoastalHero.tsx`
    - _Requirements: 6.1_
  - [ ] 6.2 Implement Coastal Wave Bento with organic fluid SVG wave dividers and pebble-shaped cards
    - Create pebble-shaped cards (`rounded-[2rem]`) separated by fluid SVG wave curves in `src/components/theme-archetypes/about/CoastalWaveBento.tsx`
    - _Requirements: 6.2_
  - [ ] 6.3 Implement Wide Horizon Project Card with upward wave swell hover transitions
    - Build wide horizon project cards that elevate gently on hover like sea swells in `src/components/theme-archetypes/portfolio/CoastalProjectCard.tsx`
    - _Requirements: 6.3_
  - [ ] 6.4 Implement Tide-Line Timeline tracker with sunrise-to-sunset color progression
    - Render experience milestones along a tide-line tracker shifting from sunrise to sunset hues in `src/components/theme-archetypes/timeline/CoastalTideTimeline.tsx`
    - _Requirements: 6.4_
  - [ ] 6.5 Implement Beach Pebble TechStack visualizer with coral and golden hour hues
    - Construct smooth beach pebble pills styled with coral and golden hour palette in `src/components/theme-archetypes/tech-stack/CoastalPebbleVisualizer.tsx`
    - _Requirements: 6.5_
  - [ ]* 6.6 Write unit tests for Coastal Sunset archetype components
    - Add unit tests verifying SVG wave rendering and responsive container constraints
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ] 7. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Implement Ramadan Moorish Palace Theme Archetypes (Theme 6)
  - [ ] 8.1 Implement Moorish Pointed Arch Hero layout with swaying golden lanterns
    - Frame hero profile inside an ornate Moorish pointed arch with gently swaying lantern animations in `src/components/theme-archetypes/hero/PalaceHero.tsx`
    - _Requirements: 7.1_
  - [ ] 8.2 Implement Palace Diwan Bento with Rub el Hizb eight-pointed star geometric flourishes
    - Build emerald velvet cards decorated with eight-pointed star corner flourishes in `src/components/theme-archetypes/about/PalaceDiwanBento.tsx`
    - _Requirements: 7.2_
  - [ ] 8.3 Implement Royal Palace Window Project Card with gold-embossed geometric lattice borders
    - Design project cards styled as palace windows with gold-embossed geometric lattice borders in `src/components/theme-archetypes/portfolio/PalaceProjectCard.tsx`
    - _Requirements: 7.3_
  - [ ] 8.4 Implement Lunar Crescent Timeline path with gold starlight milestone nodes
    - Chart career milestones along a curved lunar crescent path with gold starlight nodes in `src/components/theme-archetypes/timeline/PalaceCrescentTimeline.tsx`
    - _Requirements: 7.4_
  - [ ] 8.5 Implement Zellij Arabesque Mosaic TechStack visualizer with gold leaf borders
    - Create eight-pointed zellij mosaic tile badges with gold leaf border styling in `src/components/theme-archetypes/tech-stack/PalaceZellijVisualizer.tsx`
    - _Requirements: 7.5_
  - [ ]* 8.6 Write unit tests for Ramadan Palace archetype components
    - Add unit tests verifying geometric SVG rendering and responsive layouts
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 9. Implement Imlek Imperial Silk Scroll Theme Archetypes (Theme 7)
  - [ ] 9.1 Implement Imperial Silk Scroll Hero with wooden roller ends and Chinese knot tassels
    - Build silk scroll layout with wooden roller headers and Chinese knot tassel accents in `src/components/theme-archetypes/hero/ScrollHero.tsx`
    - _Requirements: 8.1_
  - [ ] 9.2 Implement Paper-Cut Jianzhi Bento with openwork borders and red wax seal badge
    - Create bento cards featuring traditional Jianzhi paper-cut border patterns and wax seal badges in `src/components/theme-archetypes/about/ScrollPaperCutBento.tsx`
    - _Requirements: 8.2_
  - [ ] 9.3 Implement Gold-Embossed Red Packet (Hongbao) Project Card with unfolding animation
    - Design red packet project cards with gold embossing and smooth flap-unfolding hover animation in `src/components/theme-archetypes/portfolio/ScrollProjectCard.tsx`
    - _Requirements: 8.3_
  - [ ] 9.4 Implement Auspicious Cloud Timeline with glowing red lantern markers
    - Render milestone path with auspicious cloud ribbon styling and glowing lantern markers in `src/components/theme-archetypes/timeline/ScrollCloudTimeline.tsx`
    - _Requirements: 8.4_
  - [ ] 9.5 Implement Imperial Lucky Coin TechStack visualizer with gold rims
    - Display technologies as lucky coin badges with gold rims and subtle oriental motifs in `src/components/theme-archetypes/tech-stack/ScrollCoinVisualizer.tsx`
    - _Requirements: 8.5_
  - [ ]* 9.6 Write unit tests for Imlek Scroll archetype components
    - Add unit tests verifying unfolding animations and SVG rendering
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 10. Implement Winter Cabin Theme Archetypes (Theme 8)
  - [ ] 10.1 Implement Frosted Pine Windowpane Hero with snowfall simulation and warm hearth glow
    - Render frost-framed windowpane hero overlooking snowfall with ambient fireplace hearth glow in `src/components/theme-archetypes/hero/CabinHero.tsx`
    - _Requirements: 9.1_
  - [ ] 10.2 Implement Festive Gift Box and Pine Shelf Bento with satin ribbon accents
    - Construct bento cards styled as festive wrapped gift boxes and rustic pine wood shelves in `src/components/theme-archetypes/about/CabinMantelpieceBento.tsx`
    - _Requirements: 9.2_
  - [ ] 10.3 Implement Frosted Glass Project Card with fairy light illumination on hover
    - Build project cards with ice-crystal frosted glass edges and holiday fairy light glow on hover in `src/components/theme-archetypes/portfolio/CabinProjectCard.tsx`
    - _Requirements: 9.3_
  - [ ] 10.4 Implement Snowy Pine Trail Timeline with holiday bell and bauble milestone nodes
    - Chart career milestones along a snowy pine trail with bell and bauble nodes in `src/components/theme-archetypes/timeline/CabinSnowyTimeline.tsx`
    - _Requirements: 9.4_
  - [ ] 10.5 Implement Frosted Crystal Ornament TechStack visualizer with silver reflections
    - Display tech items as frosted crystal bauble ornaments with glistening silver reflections in `src/components/theme-archetypes/tech-stack/CabinBaubleVisualizer.tsx`
    - _Requirements: 9.5_
  - [ ]* 10.6 Write unit tests for Winter Cabin archetype components
    - Add unit tests verifying frosted border styling and animation behaviors
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [ ] 11. Performance, Accessibility & Zero-CLS Integration
  - [ ] 11.1 Wire theme archetype components into main section containers with reserved aspect ratios
    - Connect theme archetypes into `Hero.tsx`, `About.tsx`, `Portfolio.tsx`, `Timeline.tsx`, and `TechStack.tsx` ensuring reserved container min-heights
    - _Requirements: 1.2, 1.5, 10.4_
  - [ ] 11.2 Implement dynamic idle-loading for theme-specific decorative assets
    - Isolate heavy SVG decors and animations behind dynamic imports with idle loading to prevent bundle duplication (>15KB delta)
    - _Requirements: 1.3, 1.4, 10.4_
  - [ ] 11.3 Implement prefers-reduced-motion support across all archetype animations
    - Add reduced-motion CSS media queries and framer-motion fallbacks replacing complex motion with opacity fades
    - _Requirements: 10.3_
  - [ ] 11.4 Audit and enforce WCAG 2.1 AA color contrast ratios across all theme layouts
    - Validate contrast ratios of at least 4.5:1 for normal text and 3:1 for large text across all 8 themes
    - _Requirements: 10.1_
  - [ ] 11.5 Verify viewport responsiveness from 360px to 2560px without horizontal overflow
    - Check and fix layout boundaries and paddings across mobile, tablet, and ultra-wide viewports
    - _Requirements: 10.2_
  - [ ]* 11.6 Write integration tests for theme switching speed and Zero-CLS verification
    - Test that switching between themes completes within 150ms without layout shifts
    - _Requirements: 1.1, 1.3, 1.5, 10.4_

- [ ] 12. Final Quality Verification (Phase 2)
  - [ ] 12.1 Run TypeScript type check across the entire codebase
    - Execute `npm run typecheck` to verify zero type errors
    - _Requirements: 1.1, 1.2_
  - [ ] 12.2 Run complete unit test suite
    - Execute `npm test` or `npx vitest run` and confirm all tests pass
    - _Requirements: 10.1, 10.2, 10.3, 10.4_
  - [ ] 12.3 Execute Next.js production build verification
    - Run `npm run build` and ensure successful static compilation for all routes
    - _Requirements: 1.3, 1.4_
  - [ ] 12.4 Update AGENTS.md documentation
    - Record all updated files, dates, and architectural reasons in `AGENTS.md`
    - _Requirements: 1.1_

## Notes

- Tasks marked with `*` are optional test-related tasks and can be skipped for a faster MVP
- Each task references specific requirements and acceptance criteria for complete traceability
- Checkpoints ensure incremental verification across implementation waves
- Unit tests validate specific component structures, styling tokens, and interaction behaviors
- All archetype components maintain standardized props for uniform data consumption

## Task Dependency Graph

```json
{
  "waves": [
    {
      "id": 0,
      "tasks": ["4.1", "5.1", "6.1", "8.1", "9.1", "10.1"]
    },
    {
      "id": 1,
      "tasks": ["4.2", "5.2", "6.2", "8.2", "9.2", "10.2"]
    },
    {
      "id": 2,
      "tasks": ["4.3", "5.3", "6.3", "8.3", "9.3", "10.3"]
    },
    {
      "id": 3,
      "tasks": ["4.4", "5.4", "6.4", "8.4", "9.4", "10.4"]
    },
    {
      "id": 4,
      "tasks": ["4.5", "5.5", "6.5", "8.5", "9.5", "10.5"]
    },
    {
      "id": 5,
      "tasks": ["4.6", "5.6", "6.6", "8.6", "9.6", "10.6"]
    },
    {
      "id": 6,
      "tasks": ["11.1", "11.2", "11.3", "11.4", "11.5"]
    },
    {
      "id": 7,
      "tasks": ["11.6"]
    },
    {
      "id": 8,
      "tasks": ["12.1", "12.2", "12.3", "12.4"]
    }
  ]
}
```
