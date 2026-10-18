# Requirements Document: Theme-Unique Layouts & Signature Experiences

## Introduction

Sistem portofolio saat ini telah mendukung 8 tema warna (`dark`, `light`, `liquid`, `catppuccin`, `sunset`, `ramadan`, `imlek`, `natal`), namun perbedaannya baru sebatas penggantian variabel warna CSS (tokens) dan partikel latar belakang. Dokumen ini mendefinisikan kebutuhan untuk menghadirkan **tata letak (layout), ritme editorial, struktur kartu, dan identitas visual yang benar-benar berbeda & unik untuk setiap tema**, sehingga pengunjung merasakan pengalaman berganti antarmuka website yang sepenuhnya hidup dan berkarakter, tanpa mengorbankan performa Core Web Vitals (LCP < 1.2s, CLS 0.000, bfcache).

## Glossary

- **Theme_Layout_Engine**: Arsitektur adaptif yang merender variasi struktur layout, grid, dan komponen berdasarkan tema yang sedang aktif
- **Layout_Variant**: Variasi tata letak struktural (misal: Terminal HUD, Swiss Editorial, VisionOS Spatial, Open Notebook, Horizon Split, Royal Arch, Silk Scroll, Winter Window)
- **Hero_Variant**: Komponen Hero yang mengubah orientasi elemen, framing foto, dan susunan CTA sesuai tema
- **Bento_Variant**: Struktur grid About Me yang menyesuaikan bentuk kartu, aksen sudut, dan ritme ruang
- **Card_Archetype**: Arketipe bentuk kartu proyek (misal: Terminal Window, Clean Catalogue, Spatial Glass, Polaroid Note, Wavy Deck, Palace Window, Red Packet, Frosted Cabin)
- **Timeline_Style**: Gaya visual alur perjalanan karir (Git Graph, Horizontal Resume Index, iOS Notification Pill, Bookmark Ribbon, Tide Line, Crescent Orbit, Auspicious Cloud, Pine Trail)
- **Zero_CLS_Transition**: Mekanisme pergantian tema dan varian layout yang terkunci tingginya (reserved dimension) sehingga tidak menimbulkan pergeseran tata letak kumulatif (CLS = 0.000)

---

## Requirements

### Requirement 1: Architectural Foundation for Theme Layouts

**User Story:** Sebagai developer & pemilik portofolio, saya ingin sistem memiliki arsitektur modular yang memungkinkan setiap tema memiliki variasi layout tanpa duplikasi kode yang masif atau penurunan performa.

#### Acceptance Criteria

1. THE Theme_Layout_Engine SHALL expose a unified `useThemeLayout()` hook providing the active `layoutVariant` and theme-specific UI capabilities.
2. THE Theme_Layout_Engine SHALL maintain standard data props (projects, profile, experiences, certificates) so all variants render the same content source.
3. THE Theme_Layout_Engine SHALL NOT trigger full page reloads or bundle duplication (>15KB delta per variant) when switching themes.
4. THE Theme_Layout_Engine SHALL isolate layout-specific heavy animations or canvas assets behind dynamic imports with idle loading.
5. THE Theme_Layout_Engine SHALL guarantee CLS = 0.000 during theme switching by reserving component container heights.

---

### Requirement 2: Theme 1 — Dark Mode (Cyberpunk Developer Terminal & Telemetry HUD)

**User Story:** Sebagai tech recruiter / developer, saya ingin tema Dark menampilkan kesan hacker dan backend engineering yang kuat melalui layout HUD dan telemetry.

#### Acceptance Criteria

1. THE Hero_Variant for `dark` SHALL render a split terminal layout: code telemetry stream (live uptime, ping, branch) on one side and typographic developer bio on the other.
2. THE Bento_Variant for `dark` SHALL display schematic blueprint cards with neon cyan/emerald glowing borders and microchip corner accents.
3. THE Card_Archetype for `dark` projects SHALL resemble terminal windows with tab headers (`~/projects/demo.sh`) and live execution buttons.
4. THE Timeline_Style for `dark` SHALL render a vertical Git commit tree graph with commit hashes, merge nodes, and branch tags.
5. THE TechStack layout for `dark` SHALL display memory block meters with simulated byte status indicators (`[LOADED 64KB]`).

---

### Requirement 3: Theme 2 — Light Mode (Swiss Architectural Minimalist & Editorial Grid)

**User Story:** Sebagai desainer / art director, saya ingin tema Light menampilkan keanggunan tata letak majalah arsitektur Swiss dengan tipografi kontras tinggi dan ruang lapang.

#### Acceptance Criteria

1. THE Hero_Variant for `light` SHALL render an architectural asymmetric layout with oversized display typography and razor-sharp 1px hairline dividers.
2. THE Bento_Variant for `light` SHALL organize biography into numbered editorial sections (`01 / IDENTITY`, `02 / PHILOSOPHY`, `03 / CRAFT`).
3. THE Card_Archetype for `light` projects SHALL render an expansive 16:9 catalogue showcase with adjacent structured metadata rather than standard boxy cards.
4. THE Timeline_Style for `light` SHALL display an editorial horizontal resume index with prominent year typography.
5. THE TechStack layout for `light` SHALL use stark monochrome typography with instant black-and-white inversion on hover.

---

### Requirement 4: Theme 3 — Liquid Glass (Apple VisionOS & Spatial iOS Interface)

**User Story:** Sebagai penggemar teknologi modern, saya ingin tema Liquid Glass terasa seperti antarmuka Apple VisionOS dan iOS dengan kedalaman spasial dan frosted glass.

#### Acceptance Criteria

1. THE Hero_Variant for `liquid` SHALL float inside multi-layered squircle frosted glass panels with specular highlight reflections and a pinned Dynamic Island header.
2. THE Bento_Variant for `liquid` SHALL use Apple-style rounded squircle cards (`rounded-3xl` to `rounded-[2.5rem]`) with fluid 3D mouse tilt.
3. THE Card_Archetype for `liquid` projects SHALL display floating spatial cards with frosted translucent action buttons and glass sheen effects.
4. THE Timeline_Style for `liquid` SHALL present experience milestones as floating iOS notification center cards.
5. THE TechStack layout for `liquid` SHALL arrange technologies into an App Store icon grid with fluid icon magnification on hover.

---

### Requirement 5: Theme 4 — Catppuccin Mocha (Warm Café Sketchbook & Artisan Journal)

**User Story:** Sebagai pengunjung yang menyukai kenyamanan estetik, saya ingin tema Catppuccin terasa seperti buku catatan desainer di kedai kopi hangat.

#### Acceptance Criteria

1. THE Hero_Variant for `catppuccin` SHALL render an Open Journal / Two-Page Diary layout with serif typography and polaroid photo framing taped with washi tape.
2. THE Bento_Variant for `catppuccin` SHALL arrange cards with slight organic rotations (`-rotate-1` / `rotate-1`), linen paper textures, and postal stamp badges.
3. THE Card_Archetype for `catppuccin` projects SHALL resemble coffee recipe cards or artisan workshop briefs with stitched seam borders.
4. THE Timeline_Style for `catppuccin` SHALL use vintage bookmark ribbons tied to embossed paper tags.
5. THE TechStack layout for `catppuccin` SHALL display warm coaster pills and wooden stamp badges.

---

### Requirement 6: Theme 5 — Sunset Beach (California Coastal & Flowing Wave UI)

**User Story:** Sebagai pengunjung kasual, saya ingin tema Sunset memberikan ketenangan liburan pantai dengan layout bergelombang dan nuansa senja tropis.

#### Acceptance Criteria

1. THE Hero_Variant for `sunset` SHALL render a panoramic horizon layout: upper sunset gradient with palm tree silhouettes and a surfboard-styled floating deck.
2. THE Bento_Variant for `sunset` SHALL divide sections with organic fluid SVG wave dividers and pebble-shaped cards (`rounded-[2rem]`).
3. THE Card_Archetype for `sunset` projects SHALL use wide horizon cards that gently roll upwards on hover like sea swells.
4. THE Timeline_Style for `sunset` SHALL display a Tide-Line tracker moving from sunrise to sunset colors.
5. THE TechStack layout for `sunset` SHALL render smooth beach pebble pills with coral and golden hour hues.

---

### Requirement 7: Theme 6 — Ramadan (Serene Arabesque Palace & Lantern Court)

**User Story:** Sebagai pengunjung yang merayakan suasana Ramadan, saya ingin tema Ramadan menghadirkan kemegahan istana dengan lengkungan mihrab dan ornamen emas.

#### Acceptance Criteria

1. THE Hero_Variant for `ramadan` SHALL frame the profile inside an ornate Moorish pointed arch (mihrab arch) with gently swaying golden lanterns.
2. THE Bento_Variant for `ramadan` SHALL incorporate eight-pointed star (Rub el Hizb) geometric corner flourishes on deep emerald velvet cards.
3. THE Card_Archetype for `ramadan` projects SHALL resemble royal palace windows with gold-embossed geometric lattice borders.
4. THE Timeline_Style for `ramadan` SHALL chart experience milestones along a lunar crescent path with gold starlight nodes.
5. THE TechStack layout for `ramadan` SHALL use arabesque mosaic tile badges with gold leaf borders.

---

### Requirement 8: Theme 7 — Imlek (Imperial Silk Scroll & Auspicious Crimson)

**User Story:** Sebagai pengunjung yang merayakan Imlek, saya ingin tema Imlek menyajikan kemewahan perayaan oriental dengan layout gulungan sutra dan lentera.

#### Acceptance Criteria

1. THE Hero_Variant for `imlek` SHALL display contents framed inside an Imperial Silk Scroll with wooden scroll roller ends and Chinese knot tassels.
2. THE Bento_Variant for `imlek` SHALL feature traditional paper-cut (Jianzhi) openwork border accents and a signature red wax seal badge.
3. THE Card_Archetype for `imlek` projects SHALL resemble gold-embossed red packets (Hongbao) that reveal details with a smooth fold animation.
4. THE Timeline_Style for `imlek` SHALL chart milestones across auspicious cloud ribbons with glowing red lantern markers.
5. THE TechStack layout for `imlek` SHALL present lucky coin badges with gold rims and subtle oriental patterns.

---

### Requirement 9: Theme 8 — Natal (Winter Cabin & Frosted Pine Window)

**User Story:** Sebagai pengunjung di musim dingin/liburan, saya ingin tema Natal terasa hangat seperti di dalam kabin kayu bersalju dengan jendela es.

#### Acceptance Criteria

1. THE Hero_Variant for `natal` SHALL simulate a frost-framed windowpane overlooking a soft winter snowfall, with a warm hearth fireplace glow illuminating the text.
2. THE Bento_Variant for `natal` SHALL arrange cards as gift boxes wrapped in festive satin ribbon accents or rustic pine wood shelves.
3. THE Card_Archetype for `natal` projects SHALL feature ice-crystal frosted glass edges that illuminate with holiday fairy light colors upon hover.
4. THE Timeline_Style for `natal` SHALL guide visitors through a snowy pine trail with holiday bell and bauble milestone nodes.
5. THE TechStack layout for `natal` SHALL display frosted crystal ornaments with glistening silver reflections.

---

### Requirement 10: Performance, Responsiveness & Accessibility

**User Story:** Sebagai semua tipe pengunjung, saya ingin setiap layout unik tetap cepat dimuat di mobile/desktop dan mudah dibaca tanpa mengorbankan aksesibilitas.

#### Acceptance Criteria

1. ALL 8 theme layout variants SHALL maintain contrast ratios of at least 4.5:1 for normal text and 3:1 for large text according to WCAG 2.1 AA.
2. ALL layout variants SHALL be fully responsive from 360px (mobile) to 2560px (ultra-wide desktop) without horizontal overflow.
3. Dynamic layout transitions SHALL respect the user's `prefers-reduced-motion` system setting by replacing complex spatial animations with simple opacity fades.
4. Switching between themes SHALL occur within 150ms without blocking the browser main thread.
