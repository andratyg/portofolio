# Implementation Plan: UX/UI Improvements

## Overview

This plan converts the UX/UI improvements design into incremental coding tasks. Work is organized in seven phases: foundation types and utilities, feedback components, loading/image system, navigation enhancements, blog enhancements, interactive features, and accessibility/form polish. Each task builds on previous ones and ends with all code wired into the existing pages and components.

The project uses **TypeScript + Next.js 15** (App Router, Server Components). Property-based tests use the **fast-check** library.

## Tasks

- [x] 1. Set up foundation: types, utilities, and testing library
  - [x] 1.1 Create `src/types/ui.ts` with all shared TypeScript interfaces
    - Define `ValidationRule`, `FormFieldProps`, `FormState`, `AsyncState`, `LoadingState`, `ScrollState`, `ContentMetadata`, `TOCItem`, `BreadcrumbItem`, `Filter`, `EmptyStateProps`, `ErrorStateProps` as specified in the design
    - Export all types from a barrel export
    - _Requirements: 1.1, 2.1, 4.1, 5.1, 6.1, 9.2_
  - [x] 1.2 Create `src/lib/validators.ts` with form validation utilities
    - Implement `validateField(value, rules)` returning `{ isValid, errors }`
    - Support rule types: `required`, `email`, `minLength`, `maxLength`, `pattern`, `custom`
    - Each rule carries bilingual `message: { id, en }`
    - _Requirements: 1.1, 4.2, 4.3, 4.4_
  - [x] 1.3 Create `src/lib/content-utils.ts` with content analysis utilities
    - Implement `calculateReadingTime(content, wpm?)` — strip HTML tags, count words, `Math.ceil` result
    - Implement `extractHeadings(html)` returning `TOCItem[]` with generated anchor IDs
    - Implement `calculateRelevanceScore(article, tags, category)` as per design algorithm
    - _Requirements: 3.1, 3.4, 3.5_
  - [x] 1.4 Install fast-check and write property tests for validators and content utils
    - Run `npm install --save-dev fast-check@^3.21.0`
    - **Property 1: Form Validation Consistency** — for any input + rule set, calling `validateField` twice must return identical `isValid` and `errors`
    - **Property 6: Reading Time Calculation** — for any lorem-generated content and wpm between 150–300, `calculateReadingTime` must return a positive integer and be deterministic
    - **Validates: Requirements 1.1, 3.1**

- [x] 2. Implement state components: EmptyState, ErrorState, LoadingState
  - [x] 2.1 Create `src/components/states/EmptyState.tsx`
    - Support variants: `no-data`, `no-results`, `no-access`, `coming-soon`
    - Accept bilingual `title`, `description`, optional `illustration`, optional `action`, optional `suggestions[]`
    - Use `useLanguage()` to display correct locale
    - Apply theme-aware styling via `cn()` + `useTheme()`
    - _Requirements: 5.1, 5.2, 9.5_
  - [x] 2.2 Create `src/components/states/ErrorState.tsx`
    - Support variants: `network`, `server`, `not-found`, `permission`, `generic`
    - Show user-friendly bilingual message (no raw stack traces)
    - Include retry button that calls `onRetry()` prop; hide button when prop absent
    - Log errors to `console.error` for debugging while showing friendly UI
    - Add `role="alert"` for accessibility
    - _Requirements: 5.3, 5.5_
  - [x] 2.3 Create `src/components/states/LoadingState.tsx`
    - Spinner and progress-bar variants
    - Accessible `role="status"` + `aria-live="polite"` + `aria-label`
    - Fully theme-aware
    - _Requirements: 1.5, 2.5_
  - [x] 2.4 Write property tests for EmptyState variant matching
    - **Property 16: Empty State Variant Matching** — render `EmptyState` with variant `no-data` and with variant `no-results`; assert each renders the semantically correct element (data-testid or text content differs between variants)
    - **Validates: Requirements 5.1, 5.2**

- [ ] 3. Implement feedback system: MicroInteraction, enhanced Toast, FormValidator
  - [x] 3.1 Create `src/components/feedback/MicroInteraction.tsx`
    - Wrap children with framer-motion `m.div` using `LazyMotion + domAnimation`
    - Variants: `ripple`, `scale`, `glow`, `shake`, `bounce`
    - Respect `duration` prop (default 200ms); prevent animation stacking
    - Pass through `className` and `disabled` props
    - _Requirements: 1.3_
  - [x] 3.2 Enhance `src/hooks/use-toast.ts` with success/error/info/warning/loading variants
    - Add `variant`, `icon`, `action`, `position`, `duration` fields to the toast config
    - Map variants to colour classes and Lucide icons (`CheckCircle2`, `XCircle`, `AlertTriangle`, `Info`, `Loader2`)
    - Keep backward compatibility with existing callers
    - _Requirements: 1.2, 1.5_
  - [x] 3.3 Create `src/components/feedback/FormValidator.tsx`
    - Render-prop component accepting `field`, `value`, `rules`, `touched`, `onValidationChange`
    - Debounce validation by 300ms using `setTimeout` / `useRef`
    - Call `validateField` from `src/lib/validators.ts`
    - Expose `isValid`, `errors`, `validationIcon`, `ariaDescribedBy` to render prop children
    - _Requirements: 1.1, 4.1, 4.2, 4.3, 4.4_
  - [x] 3.4 Create `src/hooks/use-form-validation.ts`
    - Manage full `FormState<T>`: `values`, `errors`, `touched`, `isValid`, `isSubmitting`, `submitCount`
    - Expose `handleChange`, `handleBlur`, `handleSubmit`, `reset`
    - Validate on blur; re-validate on change only after first blur
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  - [-] 3.5 Write property tests for MicroInteraction animation timing
    - **Property 19: Micro-Interaction Animation Completion** — for each variant, the specified duration prop (within 100–500ms range) should be passed to framer-motion transition and not exceed the prop value
    - **Validates: Requirements 1.3**

- [ ] 4. Implement loading and image system
  - [x] 4.1 Create `src/components/loading/ProgressiveImage.tsx`
    - Wrap `next/image` with blur-up LQIP placeholder (`blurDataURL` prop)
    - Always enforce `width`/`height` for CLS = 0
    - On error, swap to `fallbackSrc` then to a generic SVG placeholder icon
    - Expose `onLoadComplete` and `onError` callbacks
    - _Requirements: 2.3, 2.4, 5.4_
  - [x] 4.2 Create `src/components/loading/ImageFallback.tsx`
    - Generic SVG placeholder rendered when all image sources fail
    - Accept optional `alt` text; aria-hidden when decorative
    - _Requirements: 5.4_
  - [x] 4.3 Create `src/components/loading/ContentLoader.tsx`
    - Generic state-machine wrapper: `idle → loading → success | error`
    - Props: `data`, `isLoading`, `error`, `skeleton`, `emptyState`, `errorState`, `children` (render prop), `minLoadingTime` (default 300ms)
    - Enforce minimum loading time to prevent flash
    - _Requirements: 2.1, 2.4, 2.5_
  - [-] 4.4 Write property tests for image fallback cascade and loading state transitions
    - **Property 3: Image Fallback Cascade** — given a sequence of image URLs where the first N fail, the component must attempt each in order (AVIF → WebP → JPEG → fallback placeholder) using a mock `onError` counter
    - **Property 14: Loading State Transition** — for any combination of `isLoading`/`error`/`data` props fed in sequence, the rendered output should never go from `error` back to `loading` without a new `isLoading=true` trigger
    - **Validates: Requirements 2.4, 2.1, 2.5**

- [~] 5. Checkpoint — ensure foundation, feedback, and loading components compile
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement navigation enhancement components
  - [-] 6.1 Create `src/components/navigation/ScrollProgress.tsx`
    - Passive `scroll` listener + `requestAnimationFrame` for smooth 60fps updates
    - Calculate `(scrollTop / (scrollHeight - clientHeight)) * 100`
    - Render fixed-position bar at top; use CSS `transform: scaleX()` for GPU acceleration
    - Theme-aware colour via CSS custom property `var(--primary)`
    - _Requirements: 3.2_
  - [-] 6.2 Create `src/components/navigation/BackToTop.tsx`
    - Show button after scrolling past `threshold` px (default 300)
    - Smooth scroll to top via `window.scrollTo({ top: 0, behavior: 'smooth' })`
    - Animate entrance/exit with framer-motion opacity + scale
    - ARIA label from bilingual prop; keyboard accessible
    - _Requirements: 3.3_
  - [ ] 6.3 Create `src/components/navigation/EnhancedBreadcrumb.tsx`
    - Accept `items: BreadcrumbItem[]` with bilingual labels
    - Inject `<script type="application/ld+json">` with schema.org `BreadcrumbList`
    - Collapse middle items responsively; show home icon as first item
    - Use `<nav aria-label="breadcrumb">` landmark
    - _Requirements: 6.1_
  - [x] 6.4 Create `src/hooks/use-scroll-progress.ts`
    - Return `{ scrollY, scrollProgress, direction, isAtTop, isAtBottom, activeSection }`
    - Use passive scroll listener + `requestAnimationFrame`
    - Clean up listener on unmount
    - _Requirements: 3.2, 6.3_
  - [~] 6.5 Write property tests for scroll progress calculation
    - **Property 5: Scroll Progress Accuracy** — for any `scrollHeight` (500–5000) and `clientHeight` (300–800) where `scrollHeight > clientHeight`, when `scrollTop = scrollHeight - clientHeight`, progress should equal exactly 100
    - **Validates: Requirements 3.2**

- [ ] 7. Implement blog enhancement components
  - [~] 7.1 Create `src/components/blog/ReadingTime.tsx`
    - Call `calculateReadingTime` from `src/lib/content-utils.ts`
    - Display bilingual label ("min read" / "menit baca") from `translations.ts`
    - Add clock Lucide icon; controlled by `showIcon` prop
    - _Requirements: 3.1_
  - [x] 7.2 Create `src/hooks/use-reading-time.ts`
    - Accept raw article content string, return `{ minutes, wordCount }`
    - Memoise result with `useMemo`
    - _Requirements: 3.1_
  - [~] 7.3 Create `src/components/blog/TableOfContents.tsx`
    - Parse article HTML for h1–h3 elements using `extractHeadings`
    - Implement scroll-spy: highlight active heading via `IntersectionObserver`
    - Smooth-scroll to section on TOC item click
    - Render only when `wordCount > 1000`; sticky sidebar variant
    - _Requirements: 3.4_
  - [~] 7.4 Create `src/components/blog/RelatedArticles.tsx`
    - Accept `currentArticleId`, `tags[]`, `category`
    - Sort candidates by `calculateRelevanceScore` descending; display top `maxItems` (default 3)
    - Render as card grid; support `grid`, `list`, `carousel` layout props
    - _Requirements: 3.5_
  - [~] 7.5 Modify `src/components/blog/BlogDetailClient.tsx`
    - Integrate `ReadingTime` at article header
    - Integrate `ScrollProgress` at top of article
    - Integrate `BackToTop` button
    - Integrate `TableOfContents` for long articles
    - Integrate `RelatedArticles` at end of article
    - Integrate `EnhancedBreadcrumb` showing Home → Blog → Article Title
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 6.1_
  - [~] 7.6 Write property tests for reading time and TOC utilities
    - **Property 6: Reading Time Calculation** — for any generated text and wpm (150–300), `calculateReadingTime` is deterministic and positive (covers pure function in `content-utils.ts`)
    - **Property 18: Table of Contents Synchronization** — for any list of heading elements, `extractHeadings` should return one TOC item per heading in document order, with unique IDs
    - **Validates: Requirements 3.1, 3.4**
  - [~] 7.7 Write property tests for related articles relevance ordering
    - **Property 7: Related Articles Relevance** — for any set of blog posts and a reference article, `calculateRelevanceScore` should produce a deterministic score; sorting by score descending should yield a stable, non-increasing sequence
    - **Validates: Requirements 3.5**

- [ ] 8. Implement interactive components: EnhancedTooltip and FilterBadges
  - [~] 8.1 Create `src/components/interactive/EnhancedTooltip.tsx`
    - Extend `@radix-ui/react-tooltip` with bilingual content support
    - Accept `content: ReactNode | { id: ReactNode; en: ReactNode }`
    - Smart positioning: detect viewport edges and flip; stay within bounds
    - Mobile: trigger on tap; dismiss on tap outside or scroll
    - Delay 200ms before showing; arrow pointer shown by default
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_
  - [~] 8.2 Create `src/components/interactive/FilterBadges.tsx`
    - Render one badge per active filter; animate entrance/exit with `m.div`
    - Each badge has a remove (×) button calling `onRemoveFilter(filterId)`
    - "Clear all" button calls `onClearAll()`; hidden when `showClearAll={false}`
    - Keyboard: Delete/Backspace on a focused badge removes it
    - _Requirements: 9.2, 9.3, 9.4_
  - [~] 8.3 Write property tests for EnhancedTooltip viewport boundary and FilterBadges synchronization
    - **Property 8: Tooltip Viewport Boundary Detection** — for any tooltip side (`top|right|bottom|left`) and simulated viewport where the default side would overflow, the component should resolve to a non-overflowing side
    - **Property 9: Filter Badge Synchronization** — for any sequence of add/remove filter operations, the count of rendered badges must equal the length of `activeFilters` array at every step
    - **Validates: Requirements 10.4, 9.2, 9.4**

- [ ] 9. Enhance contact form with validation, loading states, and toast feedback
  - [~] 9.1 Create `src/lib/validators.ts` contact-specific validators (extend existing file)
    - Add `emailValidator`, `minLengthValidator(n)`, `requiredValidator` helpers that return `ValidationRule` objects with bilingual messages
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  - [~] 9.2 Integrate `use-form-validation` hook and `FormValidator` into the contact form component
    - Identify the existing contact form component; integrate real-time validation
    - Show inline error messages using `aria-invalid` + `aria-describedby`
    - Disable submit button when `isValid === false`; enable when all fields valid
    - Display `LoadingState` spinner while submitting; show success/error toast on completion
    - Wrap form in `MicroInteraction` variant `scale` on submit button
    - _Requirements: 1.1, 1.2, 4.1, 4.2, 4.3, 4.4, 4.5_
  - [~] 9.3 Write unit tests for contact form validation scenarios
    - Test: empty submission shows required errors for all fields
    - Test: invalid email shows email format error
    - Test: valid input enables submit button
    - Test: successful submit shows success toast
    - _Requirements: 4.1, 4.2, 4.3, 4.5_

- [ ] 10. Add accessibility improvements across all new and existing components
  - [x] 10.1 Create `src/lib/accessibility.ts` with ARIA helper utilities
    - `generateId(prefix)` — stable unique ID generator for `aria-describedby` / `aria-labelledby`
    - `useFocusTrap(ref)` hook — trap focus within modal/dialog as per design
    - `getContrastRatio(fg, bg)` — hex contrast calculation for WCAG AA verification
    - _Requirements: 7.1, 7.2, 7.4_
  - [~] 10.2 Add ARIA labels and focus indicators to all new interactive components
    - Audit `MicroInteraction`, `BackToTop`, `FilterBadges`, `EnhancedTooltip`, `ErrorState` for missing `aria-label` / `aria-labelledby`
    - Ensure `focus-visible` CSS outline is present (min 2px, theme-aware) on all interactive elements
    - Verify logical tab order within `EnhancedBreadcrumb` and `TableOfContents`
    - _Requirements: 7.1, 7.2, 7.4_
  - [~] 10.3 Add ARIA labels, `alt` text, and `aria-hidden` to icon-only elements in new components
    - Review all Lucide icon usages in new components; add `aria-hidden="true"` to decorative icons
    - Add `<span className="sr-only">` text or `aria-label` for icon-only buttons
    - Add `alt` text to `ProgressiveImage` and `ImageFallback` (or `alt=""` if decorative)
    - _Requirements: 7.1, 7.5_
  - [x] 10.4 Add new bilingual translation keys to `src/lib/translations.ts`
    - Add all new UX/UI string keys: `readingTime`, `backToTop`, `loading`, `retry`, `clearFilters`, `noResults`, `errorOccurred`, `tableOfContents`, etc.
    - Keys must be present for both `en` and `id` locales
    - _Requirements: 1.1, 3.1, 5.1, 5.2, 5.3, 6.3_
  - [~] 10.5 Write property tests for ARIA label presence and contrast utility
    - **Property 12: ARIA Label Presence** — for any rendered icon-only button via `MicroInteraction` or `BackToTop`, the DOM element should have a non-empty `aria-label` or a visible label sibling
    - **Property 13: Color Contrast Compliance** — for all theme colour pairs defined in theme config, `getContrastRatio(text, bg)` should return ≥ 4.5
    - **Validates: Requirements 7.1, 7.3**

- [ ] 11. Wire navigation active-state and scroll-spy into Navbar and homepage
  - [~] 11.1 Integrate `use-scroll-progress` into `src/components/layout/Navbar.tsx`
    - Use `activeSection` from the hook to highlight the matching nav link
    - Update active nav item as user scrolls through homepage sections
    - Add hover underline/preview effect on nav items
    - _Requirements: 6.2, 6.3, 6.4_
  - [~] 11.2 Add `BackToTop` button to the homepage (`src/app/page.tsx`)
    - Import and render `BackToTop` below the `Footer`; threshold 300px
    - _Requirements: 3.3_

- [ ] 12. Wire `ContentLoader`, `EmptyState`, and `ErrorState` into project and certificate sections
  - [~] 12.1 Integrate `ContentLoader` into `src/components/sections/Portfolio.tsx` (or equivalent)
    - Wrap project list fetch with `ContentLoader`; pass `PortfolioSkeleton` and `EmptyState variant="no-data"`
    - On fetch error, render `ErrorState variant="network"` with a retry callback
    - _Requirements: 2.1, 2.4, 5.1, 5.3_
  - [~] 12.2 Integrate `ContentLoader` into `src/components/sections/Certificates.tsx`
    - Same pattern as 12.1; use `CertificatesSkeleton` and matching empty/error states
    - _Requirements: 2.1, 2.4, 5.1, 5.3_
  - [~] 12.3 Integrate `FilterBadges` into the project filter UI
    - Display active filter badges below the filter bar; wire remove/clear-all to existing filter state
    - Show project count alongside active filters
    - Show `EmptyState variant="no-results"` when filtered projects array is empty
    - _Requirements: 9.2, 9.3, 9.4, 9.5_

- [ ] 13. Apply `EnhancedTooltip` to technology badges, achievements, and abbreviations
  - [~] 13.1 Wrap technology stack badges with `EnhancedTooltip` in `src/components/sections/TechStack.tsx` and project detail pages
    - Tooltip content: technology description from data or a static map
    - _Requirements: 10.1_
  - [~] 13.2 Wrap achievement icons in `src/components/features/AchievementModal.tsx` and `AchievementFloatingTrigger.tsx` with `EnhancedTooltip`
    - Tooltip content: bilingual achievement criteria description
    - _Requirements: 10.2_

- [~] 14. Final checkpoint — run TypeScript check and full test suite
  - Run `npx tsc --noEmit` to verify zero type errors across all new files
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property-based tests use `fast-check`; install via `npm install --save-dev fast-check@^3.21.0` in task 1.4
- All new components must support all 8 existing themes using `useTheme()` + `cn()`
- All user-visible text must be bilingual using `useLanguage()` + `src/lib/translations.ts`
- Animations must use CSS `transform`/`opacity` only and complete within 200–300ms
- Framer Motion usage must always wrap with `LazyMotion features={domAnimation}` and use `m.*` elements

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["1.4", "2.1", "2.2", "2.3", "3.4", "4.1", "4.2", "10.4"] },
    { "id": 2, "tasks": ["2.4", "3.1", "3.2", "3.3", "4.3", "6.4", "7.2", "10.1"] },
    { "id": 3, "tasks": ["3.5", "4.4", "6.1", "6.2", "6.3", "7.1", "7.3", "7.4", "8.1", "8.2", "9.1"] },
    { "id": 4, "tasks": ["6.5", "7.5", "7.6", "7.7", "8.3", "9.2", "10.2", "10.3"] },
    { "id": 5, "tasks": ["9.3", "10.5", "11.1", "11.2", "12.1", "12.2"] },
    { "id": 6, "tasks": ["12.3", "13.1", "13.2"] }
  ]
}
```
