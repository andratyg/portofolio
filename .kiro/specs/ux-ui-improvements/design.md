# Design Document: UX/UI Improvements

## Overview

This design document outlines the technical architecture and implementation strategy for enhancing the portfolio website's user experience through improved visual feedback, content loading, accessibility, and interactive features. The improvements maintain the existing architectural principles (Server Components with ISR, lazy loading, client-state management) while adding new reusable component systems that integrate seamlessly with the current 8-theme system and bilingual support.

**Core Design Principles:**
- Component reusability across all features
- Zero impact on Core Web Vitals performance
- Theme-agnostic design with full support for all 8 themes
- Bilingual support (ID/EN) for all new UI elements
- Progressive enhancement (features degrade gracefully)
- Accessibility-first implementation

## Architecture

### High-Level Component Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Application Layer                            │
│  (Next.js 15 App Router + Server Components + ISR)              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Context Providers Layer                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐   │
│  │ LanguageCtx  │ │  ThemeCtx    │ │  ToastCtx (new)      │   │
│  └──────────────┘ └──────────────┘ └──────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│               New UX/UI Component Systems                        │
│  ┌───────────────────┐  ┌──────────────────────────────────┐  │
│  │ Feedback System   │  │  Loading System                  │  │
│  │ - FormValidator   │  │  - Enhanced Skeletons            │  │
│  │ - Toast Enhanced  │  │  - ProgressiveImage              │  │
│  │ - MicroInteract   │  │  - ContentLoader                 │  │
│  └───────────────────┘  └──────────────────────────────────┘  │
│                                                                  │
│  ┌───────────────────┐  ┌──────────────────────────────────┐  │
│  │ State Components  │  │  Navigation Enhancement          │  │
│  │ - EmptyState      │  │  - EnhancedBreadcrumb            │  │
│  │ - ErrorState      │  │  - ScrollProgress                │  │
│  │ - LoadingState    │  │  - BackToTop                     │  │
│  └───────────────────┘  └──────────────────────────────────┘  │
│                                                                  │
│  ┌───────────────────┐  ┌──────────────────────────────────┐  │
│  │ Blog Enhancements │  │  Interactive Features            │  │
│  │ - ReadingTime     │  │  - EnhancedTooltip               │  │
│  │ - TableOfContents │  │  - FilterBadges                  │  │
│  │ - RelatedArticles │  │  - HoverPreview                  │  │
│  └───────────────────┘  └──────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Existing UI Primitives                          │
│    (ShadCN UI + Radix UI + Custom Components)                   │
└─────────────────────────────────────────────────────────────────┘
```

### Directory Structure

```
src/
├── components/
│   ├── feedback/              # NEW: Visual feedback components
│   │   ├── FormValidator.tsx
│   │   ├── MicroInteraction.tsx
│   │   └── ToastNotification.tsx
│   │
│   ├── loading/               # NEW: Enhanced loading states
│   │   ├── ProgressiveImage.tsx
│   │   ├── ContentLoader.tsx
│   │   └── ImageFallback.tsx
│   │
│   ├── states/                # NEW: Empty/Error/Loading states
│   │   ├── EmptyState.tsx
│   │   ├── ErrorState.tsx
│   │   └── LoadingState.tsx
│   │
│   ├── navigation/            # NEW: Navigation enhancements
│   │   ├── EnhancedBreadcrumb.tsx
│   │   ├── ScrollProgress.tsx
│   │   └── BackToTop.tsx
│   │
│   ├── blog/                  # ENHANCED: Blog-specific components
│   │   ├── ReadingTime.tsx         # NEW
│   │   ├── TableOfContents.tsx     # NEW
│   │   ├── RelatedArticles.tsx     # NEW
│   │   ├── BlogDetailClient.tsx    # MODIFIED
│   │   └── BlogListClient.tsx      # MODIFIED
│   │
│   ├── interactive/           # NEW: Interactive UI elements
│   │   ├── EnhancedTooltip.tsx
│   │   ├── FilterBadges.tsx
│   │   └── HoverPreview.tsx
│   │
│   ├── skeletons/             # ENHANCED: Existing skeletons
│   │   └── [existing files modified for CLS prevention]
│   │
│   └── ui/                    # ENHANCED: ShadCN UI primitives
│       ├── tooltip.tsx             # MODIFIED
│       └── [existing files]
│
├── hooks/
│   ├── use-form-validation.ts      # NEW
│   ├── use-intersection.ts         # NEW
│   ├── use-scroll-progress.ts      # NEW
│   └── use-reading-time.ts         # NEW
│
├── lib/
│   ├── validators.ts               # NEW: Form validation utilities
│   ├── content-utils.ts            # NEW: Content analysis utilities
│   └── accessibility.ts            # NEW: A11y helper functions
│
└── types/
    └── ui.ts                       # NEW: UI-specific TypeScript types
```

## Components and Interfaces

### 1. Feedback System Components

#### 1.1 FormValidator Component

**Purpose:** Real-time form validation with inline error messages and visual feedback.

**Props Interface:**
```typescript
interface FormValidatorProps {
  field: string;                    // Field identifier
  value: string;                    // Current field value
  rules: ValidationRule[];          // Array of validation rules
  touched: boolean;                 // Whether field has been touched
  onValidationChange: (isValid: boolean, errors: string[]) => void;
  children: (props: FormFieldProps) => React.ReactNode; // Render prop
}

interface ValidationRule {
  type: 'required' | 'email' | 'minLength' | 'maxLength' | 'pattern' | 'custom';
  value?: any;                      // Rule-specific value (e.g., minLength: 5)
  message: {                        // Bilingual error messages
    id: string;
    en: string;
  };
  validator?: (value: string) => boolean; // Custom validation function
}

interface FormFieldProps {
  isValid: boolean;
  errors: string[];
  validationIcon: React.ReactNode; // Checkmark or error icon
  ariaDescribedBy: string;         // ARIA error message ID
}
```

**Features:**
- Debounced validation (300ms) to reduce excessive validation calls
- Visual validation status icons (checkmark for valid, error icon for invalid)
- ARIA-compliant error announcements
- Theme-aware styling
- Bilingual error messages

#### 1.2 MicroInteraction Component

**Purpose:** Reusable micro-interaction wrapper for buttons, links, and interactive elements.

**Props Interface:**
```typescript
interface MicroInteractionProps {
  children: React.ReactNode;
  variant: 'ripple' | 'scale' | 'glow' | 'shake' | 'bounce';
  duration?: number;                // Animation duration in ms (default: 200)
  disabled?: boolean;
  onInteract?: () => void;
  className?: string;
}
```

**Variants:**
- **ripple:** Material Design ripple effect
- **scale:** Scale transform on click (0.95 → 1.0)
- **glow:** Subtle glow effect on hover
- **shake:** Gentle shake for errors
- **bounce:** Spring bounce on click

#### 1.3 ToastNotification (Enhanced)

**Purpose:** Enhanced toast system with success/error/info/warning variants.

**Extended Interface:**
```typescript
interface ToastConfig extends ToastProps {
  variant?: 'success' | 'error' | 'info' | 'warning' | 'loading';
  icon?: React.ReactNode;           // Custom icon override
  action?: {
    label: string;
    onClick: () => void;
  };
  position?: 'top-right' | 'top-center' | 'bottom-right' | 'bottom-center';
  duration?: number;                // Auto-dismiss duration (0 = no auto-dismiss)
}
```

### 2. Loading System Components

#### 2.1 ProgressiveImage Component

**Purpose:** Image component with blur-up loading, fallback handling, and CLS prevention.

**Props Interface:**
```typescript
interface ProgressiveImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  blurDataURL?: string;             // Low-quality placeholder
  fallbackSrc?: string;             // Fallback image if load fails
  priority?: boolean;               // Above-the-fold optimization
  className?: string;
  onLoadComplete?: () => void;
  onError?: (error: Error) => void;
}
```

**Features:**
- Automatic aspect ratio calculation and enforcement (CLS = 0)
- LQIP (Low Quality Image Placeholder) blur-up technique
- Graceful fallback to generic placeholder on error
- IntersectionObserver-based lazy loading
- AVIF/WebP format detection and loading

#### 2.2 ContentLoader Component

**Purpose:** Intelligent content loader that displays skeletons, handles errors, and shows empty states.

**Props Interface:**
```typescript
interface ContentLoaderProps<T> {
  data: T[] | null | undefined;
  isLoading: boolean;
  error?: Error | null;
  skeleton: React.ReactNode;         // Skeleton component to show while loading
  emptyState: React.ReactNode;       // Empty state when data is empty array
  errorState?: React.ReactNode;      // Optional custom error state
  children: (data: T[]) => React.ReactNode; // Render function for loaded data
  minLoadingTime?: number;           // Minimum loading time to prevent flash (default: 300ms)
}
```

**State Machine:**
```
┌─────────┐      ┌─────────┐      ┌─────────┐
│ Loading │─────▶│ Loaded  │─────▶│ Display │
└─────────┘      └─────────┘      └─────────┘
     │                                  │
     │                                  │
     ▼                                  ▼
┌─────────┐                        ┌──────────┐
│  Error  │                        │  Empty   │
└─────────┘                        └──────────┘
```

### 3. State Components

#### 3.1 EmptyState Component

**Purpose:** Consistent empty state UI with illustration, message, and CTA.

**Props Interface:**
```typescript
interface EmptyStateProps {
  variant: 'no-data' | 'no-results' | 'no-access' | 'coming-soon';
  title: {
    id: string;
    en: string;
  };
  description: {
    id: string;
    en: string;
  };
  illustration?: React.ReactNode;    // Custom illustration/icon
  action?: {
    label: { id: string; en: string; };
    onClick: () => void;
    icon?: React.ReactNode;
  };
  suggestions?: string[];            // Optional suggestions (for no-results)
}
```

**Variant Examples:**
- **no-data:** "No projects yet. Create your first project to get started."
- **no-results:** "No results found for 'React'. Try different keywords or filters."
- **no-access:** "You don't have permission to view this content."
- **coming-soon:** "This feature is coming soon. Stay tuned!"

#### 3.2 ErrorState Component

**Purpose:** User-friendly error display with retry mechanism.

**Props Interface:**
```typescript
interface ErrorStateProps {
  error: Error | string;
  variant: 'network' | 'server' | 'not-found' | 'permission' | 'generic';
  onRetry?: () => void;
  showDetails?: boolean;             // Show technical error details (dev mode)
  className?: string;
}
```

**Features:**
- User-friendly error messages (no raw stack traces)
- Retry button with exponential backoff indication
- Theme-aware error illustration
- Optional technical details toggle for debugging

### 4. Navigation Enhancement Components

#### 4.1 EnhancedBreadcrumb Component

**Purpose:** Breadcrumb navigation with structured data and dynamic updates.

**Props Interface:**
```typescript
interface BreadcrumbItem {
  label: { id: string; en: string; };
  href: string;
  icon?: React.ReactNode;
}

interface EnhancedBreadcrumbProps {
  items: BreadcrumbItem[];
  maxItems?: number;                 // Collapse middle items if exceeds (default: 4)
  showHome?: boolean;                // Show home icon as first item (default: true)
  separator?: React.ReactNode;       // Custom separator (default: ChevronRight)
  className?: string;
}
```

**Features:**
- Automatic schema.org BreadcrumbList JSON-LD injection
- Responsive collapse for mobile (show first + last 2 items)
- Keyboard navigation support
- ARIA navigation landmark

#### 4.2 ScrollProgress Component

**Purpose:** Visual scroll progress indicator for long-form content.

**Props Interface:**
```typescript
interface ScrollProgressProps {
  target?: 'window' | string;        // Scroll container selector (default: window)
  position?: 'top' | 'bottom';       // Progress bar position (default: top)
  height?: number;                   // Bar height in pixels (default: 3)
  color?: string;                    // Custom color (default: theme primary)
  showPercentage?: boolean;          // Show percentage label (default: false)
  className?: string;
}
```

**Implementation Details:**
- Uses `requestAnimationFrame` for smooth updates (60fps)
- Passive scroll listener for performance
- CSS transform for GPU acceleration
- Fixed positioning with z-index management

#### 4.3 BackToTop Component

**Purpose:** Floating button to scroll back to top, appears after threshold.

**Props Interface:**
```typescript
interface BackToTopProps {
  threshold?: number;                // Show after scrolling X pixels (default: 300)
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  smooth?: boolean;                  // Smooth scroll (default: true)
  icon?: React.ReactNode;            // Custom icon
  label?: { id: string; en: string; }; // Optional label for accessibility
  className?: string;
}
```

### 5. Blog Enhancement Components

#### 5.1 ReadingTime Component

**Purpose:** Calculate and display estimated reading time.

**Props Interface:**
```typescript
interface ReadingTimeProps {
  content: string;                   // Article content (plain text or HTML)
  wordsPerMinute?: number;           // Reading speed (default: 200)
  showIcon?: boolean;                // Show clock icon (default: true)
  format?: 'short' | 'long';         // "5 min read" vs "5 minute read"
  className?: string;
}
```

**Calculation Logic:**
```typescript
function calculateReadingTime(content: string, wpm: number = 200): number {
  // Strip HTML tags
  const text = content.replace(/<[^>]+>/g, '');
  // Count words (split by whitespace, filter empty)
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  // Calculate time in minutes, round up
  return Math.ceil(wordCount / wpm);
}
```

#### 5.2 TableOfContents Component

**Purpose:** Auto-generated table of contents from article headings.

**Props Interface:**
```typescript
interface TOCItem {
  id: string;                        // Heading anchor ID
  level: number;                     // Heading level (1-6)
  text: string;                      // Heading text content
}

interface TableOfContentsProps {
  content: string | React.ReactNode; // Article content to parse
  maxDepth?: number;                 // Max heading level to include (default: 3)
  activeId?: string;                 // Currently active section ID
  position?: 'sidebar' | 'inline';   // Rendering position
  title?: { id: string; en: string; };
  className?: string;
}
```

**Features:**
- Auto-scroll to active section with smooth behavior
- Highlight active section based on viewport position
- Collapsible nested items
- Sticky positioning for sidebar variant

#### 5.3 RelatedArticles Component

**Purpose:** Display related articles based on tags/categories.

**Props Interface:**
```typescript
interface RelatedArticlesProps {
  currentArticleId: string;
  tags?: string[];                   // Current article tags for matching
  category?: string;                 // Current article category
  maxItems?: number;                 // Number of related articles (default: 3)
  layout?: 'grid' | 'list' | 'carousel';
  className?: string;
}
```

**Matching Algorithm:**
```typescript
function calculateRelevanceScore(article: BlogPost, tags: string[], category: string): number {
  let score = 0;
  // +3 points for same category
  if (article.category === category) score += 3;
  // +1 point per matching tag
  const matchingTags = article.tags.filter(tag => tags.includes(tag));
  score += matchingTags.length;
  // +2 points if published within last 30 days (recency boost)
  const daysSincePublished = (Date.now() - article.publishedAt) / (1000 * 60 * 60 * 24);
  if (daysSincePublished <= 30) score += 2;
  return score;
}
```

### 6. Interactive Components

#### 6.1 EnhancedTooltip Component

**Purpose:** Rich tooltips with bilingual support, custom styling, and smart positioning.

**Props Interface:**
```typescript
interface EnhancedTooltipProps {
  content: React.ReactNode | { id: React.ReactNode; en: React.ReactNode; };
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  delayDuration?: number;            // Delay before showing (default: 200ms)
  maxWidth?: number;                 // Max tooltip width (default: 300)
  richContent?: boolean;             // Allow HTML/components in tooltip
  showArrow?: boolean;               // Show arrow pointer (default: true)
  className?: string;
}
```

**Smart Positioning:**
- Detects viewport edges and flips to prevent overflow
- Adjusts alignment if content is too wide
- Mobile: shows on tap, dismissed by tap outside or scroll

#### 6.2 FilterBadges Component

**Purpose:** Active filter tags with individual remove capability.

**Props Interface:**
```typescript
interface Filter {
  id: string;
  label: { id: string; en: string; };
  value: any;
  category?: string;                 // Optional filter category grouping
}

interface FilterBadgesProps {
  activeFilters: Filter[];
  onRemoveFilter: (filterId: string) => void;
  onClearAll: () => void;
  showClearAll?: boolean;            // Show "Clear all" button (default: true)
  maxVisible?: number;               // Max badges before "+N more" (default: unlimited)
  className?: string;
}
```

**Features:**
- Animated entrance/exit with framer-motion
- Grouped by category (optional)
- Keyboard support (Delete/Backspace to remove)
- Result count display

## Data Models

### 1. Form Validation State

```typescript
interface FormState<T> {
  values: T;
  errors: Record<keyof T, string[]>;
  touched: Record<keyof T, boolean>;
  isValid: boolean;
  isSubmitting: boolean;
  submitCount: number;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  validatedAt: number;               // Timestamp for cache invalidation
}
```

### 2. Loading States

```typescript
type LoadingState = 'idle' | 'loading' | 'success' | 'error';

interface AsyncState<T> {
  data: T | null;
  state: LoadingState;
  error: Error | null;
  timestamp: number;                 // Last update timestamp
}
```

### 3. Scroll State

```typescript
interface ScrollState {
  scrollY: number;
  scrollProgress: number;            // 0-100 percentage
  direction: 'up' | 'down' | 'none';
  isAtTop: boolean;
  isAtBottom: boolean;
  activeSection: string | null;      // ID of currently visible section
}
```

### 4. Content Metadata

```typescript
interface ContentMetadata {
  wordCount: number;
  readingTime: number;               // In minutes
  headings: TOCItem[];
  images: { src: string; alt: string; }[];
  links: { href: string; text: string; }[];
  publishedAt?: Date;
  lastModified?: Date;
}
```

## Research Summary

### Form Validation Best Practices

Based on research into modern form UX patterns, the following principles inform the design:

1. **Real-time validation timing:**
   - Validate on blur for required fields
   - Validate on change only after first blur (prevents premature error messages)
   - Show success indicators immediately when valid

2. **Error message positioning:**
   - Inline errors directly below the field (not in tooltips)
   - Use color + icon + text (don't rely on color alone for accessibility)
   - Keep messages concise and actionable

3. **Accessibility requirements:**
   - Use `aria-invalid` when field has errors
   - Use `aria-describedby` to link field to error message
   - Announce errors to screen readers with `role="alert"`

### Image Loading Strategies

Research into Core Web Vitals optimization reveals:

1. **Blur-up technique:**
   - Load tiny placeholder (20x20px, <2KB) inline as base64
   - Display with blur filter
   - Load full image in background
   - Swap with fade transition

2. **CLS prevention:**
   - Always specify width/height or aspect-ratio
   - Reserve space with min-height on container
   - Use `content-visibility: auto` for off-screen images

3. **Format selection priority:**
   - AVIF (best compression, limited support)
   - WebP (good compression, wide support)
   - JPEG/PNG (fallback)

### Accessibility Standards (WCAG 2.1 AA)

Key requirements implemented:

1. **Keyboard Navigation:**
   - All interactive elements focusable via Tab
   - Logical tab order (reading order)
   - Visible focus indicators (min 2px outline, 3:1 contrast)
   - Escape key to close modals/dropdowns

2. **Color Contrast:**
   - Normal text: 4.5:1 contrast ratio
   - Large text (18pt+): 3:1 contrast ratio
   - UI components: 3:1 contrast ratio

3. **Screen Reader Support:**
   - Semantic HTML (nav, article, aside, etc.)
   - ARIA labels for icon-only buttons
   - ARIA live regions for dynamic content
   - Skip links for main content

## Integration Points

### 1. Theme System Integration

All new components must integrate with the existing ThemeContext:

```typescript
// In each component
const { theme } = useTheme();

// Theme-specific styling
const themeStyles = {
  dark: "bg-card/80 border-primary/40",
  light: "bg-card border-foreground/20",
  catppuccin: "craft-stitched-border bg-card/95",
  sunset: "glass-card border-orange-500/30",
  ramadan: "mihrab-arch-card border-amber-500/40",
  imlek: "border-red-700/50 bg-card/95",
  natal: "frost-window-card border-cyan-400/40",
  liquid: "glass-card border-white/10 backdrop-blur-2xl"
};

const className = cn(themeStyles[theme], props.className);
```

**Theme-specific considerations:**
- **Dark theme:** Higher contrast borders, glow effects
- **Light theme:** Sharp edges, high contrast text
- **Catppuccin:** Rounded corners, warm tones, craft aesthetics
- **Seasonal themes:** Special decorative elements (lanterns for Imlek, snowflakes for Natal)

### 2. Language System Integration

All text content must be bilingual:

```typescript
// In each component
const { language, t } = useLanguage();

// Bilingual prop pattern
interface TextProp {
  id: string;  // Indonesian text
  en: string;  // English text
}

// Usage
const displayText = language === 'id' ? textProp.id : textProp.en;
```

**Translation file extensions:**
```typescript
// In src/lib/translations.ts
export const translations = {
  en: {
    // ... existing translations
    // Add new UX/UI strings
    readingTime: 'min read',
    backToTop: 'Back to top',
    loading: 'Loading...',
    retry: 'Retry',
    clearFilters: 'Clear all filters',
    noResults: 'No results found',
    errorOccurred: 'An error occurred',
    // ... etc
  },
  id: {
    // ... Indonesian versions
    readingTime: 'menit baca',
    backToTop: 'Kembali ke atas',
    loading: 'Memuat...',
    retry: 'Coba lagi',
    clearFilters: 'Hapus semua filter',
    noResults: 'Tidak ada hasil',
    errorOccurred: 'Terjadi kesalahan',
    // ... etc
  }
};
```

### 3. Firebase Integration

Loading states and error handling for Firestore operations:

```typescript
// Example pattern for data fetching with new loading components
function ProjectList() {
  const [state, setState] = useState<AsyncState<Project[]>>({
    data: null,
    state: 'idle',
    error: null,
    timestamp: 0
  });

  useEffect(() => {
    setState(prev => ({ ...prev, state: 'loading' }));
    
    fetchProjects()
      .then(data => {
        setState({
          data,
          state: 'success',
          error: null,
          timestamp: Date.now()
        });
      })
      .catch(error => {
        setState({
          data: null,
          state: 'error',
          error,
          timestamp: Date.now()
        });
      });
  }, []);

  return (
    <ContentLoader
      data={state.data}
      isLoading={state.state === 'loading'}
      error={state.error}
      skeleton={<PortfolioSkeleton />}
      emptyState={<EmptyState variant="no-data" ... />}
    >
      {(projects) => <ProjectGrid projects={projects} />}
    </ContentLoader>
  );
}
```

### 4. Framer Motion Integration

Use LazyMotion for performance:

```typescript
import { LazyMotion, domAnimation, m } from 'framer-motion';

// Wrap component tree once
<LazyMotion features={domAnimation}>
  {/* Animation components */}
</LazyMotion>

// Use 'm' instead of 'motion' for lazy loading
<m.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  {content}
</m.div>
```

**Animation performance guidelines:**
- Only animate transform and opacity (GPU-accelerated)
- Keep duration under 400ms for UI feedback
- Use spring animations sparingly (more expensive)
- Prefer CSS transitions for simple hover effects

### 5. Toast System Integration

Extend existing toast hook:

```typescript
// In src/hooks/use-toast.ts
// Add variant styling
const variantStyles = {
  success: 'bg-emerald-500 text-white',
  error: 'bg-red-500 text-white',
  warning: 'bg-amber-500 text-black',
  info: 'bg-blue-500 text-white',
  loading: 'bg-gray-500 text-white'
};

// Add icon mapping
const variantIcons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
  loading: Loader2
};

// Enhanced toast function
function toast(options: ToastConfig) {
  const icon = options.icon || variantIcons[options.variant || 'info'];
  const className = cn(
    variantStyles[options.variant || 'info'],
    options.className
  );
  
  // ... rest of implementation
}
```

## Implementation Approach

### Phase 1: Foundation Components (Week 1-2)

**Priority:** High  
**Dependencies:** None

1. **Create base state components:**
   - EmptyState component with all variants
   - ErrorState component with retry logic
   - LoadingState component with spinner variations

2. **Implement feedback system:**
   - MicroInteraction wrapper component
   - FormValidator with validation rules engine
   - Enhanced toast system with variants

3. **Set up TypeScript types:**
   - Create `src/types/ui.ts` with all interfaces
   - Add JSDoc comments for all public interfaces
   - Export types from main types barrel file

**Testing strategy:**
- Unit tests for validation logic
- Storybook stories for visual regression testing
- Accessibility audit with axe-devtools

### Phase 2: Loading & Image Optimization (Week 2-3)

**Priority:** High  
**Dependencies:** Phase 1

1. **Implement ProgressiveImage:**
   - Generate LQIP placeholders for existing images
   - Add AVIF/WebP format detection
   - Implement fallback cascade
   - Add error boundary for image failures

2. **Enhance skeleton loaders:**
   - Modify existing skeletons to prevent CLS
   - Add theme-aware skeleton colors
   - Create skeleton animation variants

3. **Build ContentLoader wrapper:**
   - Implement state machine logic
   - Add minimum loading time to prevent flash
   - Create loading → success/error transitions

**Testing strategy:**
- Lighthouse audits for CLS improvements
- Network throttling tests (Slow 3G)
- Error injection tests for fallback paths

### Phase 3: Navigation Enhancements (Week 3-4)

**Priority:** Medium  
**Dependencies:** Phase 1

1. **Build EnhancedBreadcrumb:**
   - Parse route segments for auto-generation
   - Add schema.org JSON-LD
   - Implement responsive collapse logic

2. **Create ScrollProgress:**
   - Implement passive scroll listener
   - Add percentage calculation
   - Style for all themes

3. **Build BackToTop button:**
   - Add visibility threshold detection
   - Implement smooth scroll behavior
   - Add keyboard accessibility (focus trap)

**Testing strategy:**
- Manual testing on long pages (blog posts)
- Keyboard navigation testing
- Mobile scroll behavior testing

### Phase 4: Blog Enhancements (Week 4-5)

**Priority:** Medium  
**Dependencies:** Phase 2, Phase 3

1. **Implement ReadingTime:**
   - Create word counting utility
   - Add to blog post template
   - Style for all themes

2. **Build TableOfContents:**
   - Parse article HTML for headings
   - Generate anchor IDs
   - Implement scroll spy for active section
   - Add smooth scroll to section

3. **Create RelatedArticles:**
   - Implement relevance algorithm
   - Fetch related posts from Firestore
   - Create card grid layout

**Testing strategy:**
- Content parsing tests (various HTML structures)
- Relevance algorithm unit tests
- Visual regression tests for layouts

### Phase 5: Interactive Features (Week 5-6)

**Priority:** Medium  
**Dependencies:** Phase 1

1. **Build EnhancedTooltip:**
   - Extend Radix UI Tooltip
   - Add bilingual content support
   - Implement smart positioning
   - Add mobile touch handling

2. **Create FilterBadges:**
   - Implement tag rendering
   - Add remove/clear all functionality
   - Animate with framer-motion
   - Integrate with existing filter systems

3. **Build HoverPreview:**
   - Implement hover delay logic
   - Create preview card component
   - Add data prefetching

**Testing strategy:**
- Tooltip positioning edge cases
- Mobile touch interaction tests
- Filter state synchronization tests

### Phase 6: Form Validation Enhancement (Week 6-7)

**Priority:** High  
**Dependencies:** Phase 1, Phase 5

1. **Enhance Contact form:**
   - Integrate FormValidator component
   - Add real-time validation
   - Implement success/error toasts
   - Add loading states

2. **Create validation utilities:**
   - Email validation regex
   - Length validators
   - Custom validators for specific fields
   - Async validators (e.g., check email availability)

3. **Add accessibility features:**
   - ARIA error announcements
   - Focus management
   - Error summary component

**Testing strategy:**
- Form validation logic unit tests
- E2E form submission tests
- Screen reader testing (NVDA/JAWS)

### Phase 7: Accessibility Audit & Polish (Week 7-8)

**Priority:** High  
**Dependencies:** All previous phases

1. **Conduct comprehensive audit:**
   - Run axe DevTools on all pages
   - Manual keyboard navigation testing
   - Screen reader testing (NVDA, JAWS, VoiceOver)
   - Color contrast verification

2. **Fix identified issues:**
   - Add missing ARIA labels
   - Fix keyboard trap issues
   - Improve focus indicators
   - Ensure logical tab order

3. **Document accessibility features:**
   - Create accessibility statement page
   - Document keyboard shortcuts
   - Add skip links where needed

**Testing strategy:**
- WCAG 2.1 AA compliance checklist
- Automated testing with Pa11y or Lighthouse
- Manual testing with assistive technologies

## Error Handling

### Error Boundary Strategy

```typescript
// Granular error boundaries for each major feature
<ErrorBoundary
  fallback={(error) => (
    <ErrorState
      error={error}
      variant="generic"
      onRetry={() => window.location.reload()}
    />
  )}
  onError={(error, errorInfo) => {
    // Log to error tracking service (e.g., Sentry)
    console.error('Error caught by boundary:', error, errorInfo);
  }}
>
  <FeatureComponent />
</ErrorBoundary>
```

### Network Error Handling

```typescript
async function fetchWithRetry<T>(
  fetchFn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fetchFn();
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry for client errors (4xx)
      if (error instanceof Response && error.status >= 400 && error.status < 500) {
        throw error;
      }
      
      // Exponential backoff
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
      }
    }
  }
  
  throw lastError!;
}
```

### Form Error Handling

```typescript
interface FormErrorState {
  fieldErrors: Record<string, string[]>;  // Field-specific errors
  formError: string | null;               // Global form error
  networkError: boolean;                  // Network-related error
}

// Display priorities:
// 1. Show field errors inline
// 2. Show form-level error in toast or alert
// 3. Show network error with retry option
```

## Testing Strategy

### Unit Tests

**Tools:** Jest + React Testing Library

**Coverage targets:**
- Validation logic: 100%
- Utility functions: 100%
- Component logic: 80%+

**Example test:**
```typescript
describe('FormValidator', () => {
  it('should validate email format', () => {
    const rule: ValidationRule = {
      type: 'email',
      message: { id: 'Email tidak valid', en: 'Invalid email' }
    };
    
    expect(validateField('test@example.com', [rule])).toEqual({
      isValid: true,
      errors: []
    });
    
    expect(validateField('invalid-email', [rule])).toEqual({
      isValid: false,
      errors: ['Invalid email']
    });
  });
});
```

### Integration Tests

**Tools:** Playwright or Cypress

**Critical user flows:**
1. Form submission with validation errors
2. Image loading with network throttling
3. Filter application and removal
4. Scroll progress tracking
5. Toast notification lifecycle

### Accessibility Tests

**Tools:** axe-core, Pa11y, manual testing

**Checklist:**
- [ ] All interactive elements keyboard accessible
- [ ] Focus indicators visible (2px outline, 3:1 contrast)
- [ ] ARIA labels present and descriptive
- [ ] Color contrast meets WCAG AA (4.5:1)
- [ ] Screen reader announcements appropriate
- [ ] No keyboard traps
- [ ] Skip links functional

### Performance Tests

**Tools:** Lighthouse CI, Chrome DevTools

**Metrics to monitor:**
- CLS (Cumulative Layout Shift) < 0.1
- FCP (First Contentful Paint) < 1.8s
- LCP (Largest Contentful Paint) < 2.5s
- TTI (Time to Interactive) < 3.8s
- TBT (Total Blocking Time) < 300ms

**Before/after comparison:**
```
Baseline (current):
- CLS: ~0.05
- LCP: ~2.1s
- TTI: ~3.2s

Target (after implementation):
- CLS: <0.02 (improvement via skeleton loaders)
- LCP: <1.8s (improvement via progressive images)
- TTI: <3.0s (maintain or improve)
```

## Performance Considerations

### 1. Code Splitting Strategy

```typescript
// Lazy load non-critical UX components
const EnhancedTooltip = dynamic(() => 
  import('@/components/interactive/EnhancedTooltip'),
  { ssr: false } // No SSR needed for tooltips
);

const TableOfContents = dynamic(() =>
  import('@/components/blog/TableOfContents'),
  { loading: () => <Skeleton className="w-64 h-96" /> }
);
```

### 2. Bundle Size Budget

**Maximum additions:**
- Base feedback system: +8KB gzipped
- Loading system: +5KB gzipped
- Navigation enhancements: +4KB gzipped
- Blog enhancements: +6KB gzipped
- Interactive features: +7KB gzipped

**Total estimated addition:** +30KB gzipped (~90KB uncompressed)

**Mitigation strategies:**
- Tree-shaking unused variants
- Dynamic imports for below-fold components
- Share common utilities
- Use existing dependencies (no new major libraries)

### 3. Runtime Performance

**Animation budget:**
- 16ms per frame (60fps target)
- Max 3 concurrent animations
- Use CSS transforms only (GPU-accelerated)
- Debounce scroll listeners (16ms with rAF)

**Memory considerations:**
- Clean up scroll listeners on unmount
- Limit cached validation results (max 50 fields)
- Unsubscribe from observers
- Clear animation timers

### 4. Image Optimization

**Optimization checklist:**
- [ ] Generate AVIF versions for all images
- [ ] Generate WebP versions as fallback
- [ ] Create LQIP placeholders (20x20px, <2KB each)
- [ ] Implement lazy loading for below-fold images
- [ ] Use `priority` prop for LCP images
- [ ] Implement `sizes` attribute for responsive images

**Expected savings:**
- AVIF: 50-60% smaller than JPEG
- WebP: 30-40% smaller than JPEG
- LQIP: ~2KB vs 200KB+ full image (99% reduction in initial load)

## Accessibility Implementation

### 1. ARIA Landmarks

```typescript
// Semantic structure
<header role="banner">
  <nav role="navigation" aria-label="Main navigation">
    {/* Navigation items */}
  </nav>
</header>

<main role="main">
  <article>
    {/* Main content */}
  </article>
  <aside role="complementary" aria-label="Related articles">
    {/* Related content */}
  </aside>
</main>

<footer role="contentinfo">
  {/* Footer content */}
</footer>
```

### 2. Form Accessibility

```typescript
// Complete accessible form field example
<div className="form-field">
  <label htmlFor="email" className="form-label">
    {t.emailLabel}
    <span className="required" aria-label="required">*</span>
  </label>
  
  <Input
    id="email"
    type="email"
    aria-required="true"
    aria-invalid={hasError}
    aria-describedby={hasError ? "email-error" : "email-hint"}
  />
  
  {!hasError && (
    <span id="email-hint" className="form-hint">
      {t.emailHint}
    </span>
  )}
  
  {hasError && (
    <div id="email-error" className="form-error" role="alert">
      {errorMessage}
    </div>
  )}
</div>
```

### 3. Keyboard Navigation

**Implemented shortcuts:**
- `Tab` / `Shift+Tab`: Navigate interactive elements
- `Enter` / `Space`: Activate buttons/links
- `Escape`: Close modals, dropdowns, tooltips
- `Arrow keys`: Navigate within menus, carousels
- `Home` / `End`: Jump to first/last item in lists
- `/`: Focus search input (global)
- `D`: Toggle dark/light theme (existing)

**Focus management:**
```typescript
// Trap focus within modal
function useFocusTrap(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    
    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
    
    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };
    
    element.addEventListener('keydown', handleTab);
    firstElement.focus();
    
    return () => element.removeEventListener('keydown', handleTab);
  }, [ref]);
}
```

### 4. Screen Reader Support

**Live regions for dynamic content:**
```typescript
// Announce form validation errors
<div
  role="alert"
  aria-live="polite"
  aria-atomic="true"
  className="sr-only"
>
  {errorMessage}
</div>

// Announce loading states
<div
  role="status"
  aria-live="polite"
  aria-atomic="true"
  className="sr-only"
>
  {isLoading ? t.loading : null}
</div>
```

**Descriptive labels:**
```typescript
// Icon-only button with label
<button aria-label={t.closeDialog}>
  <X className="h-4 w-4" aria-hidden="true" />
</button>

// Tooltip trigger
<EnhancedTooltip content={description}>
  <button aria-describedby="tooltip-description">
    <Info className="h-4 w-4" aria-hidden="true" />
    <span className="sr-only">{t.moreInformation}</span>
  </button>
</EnhancedTooltip>
```

### 5. Color and Contrast

**Contrast checker utility:**
```typescript
function getContrastRatio(fg: string, bg: string): number {
  const getLuminance = (color: string): number => {
    // Convert hex to RGB
    const rgb = parseInt(color.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    
    // Calculate relative luminance
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };
  
  const l1 = getLuminance(fg);
  const l2 = getLuminance(bg);
  
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

// Usage in theme validation
THEME_CONFIGS.forEach(theme => {
  const textContrast = getContrastRatio(theme.colors.text, theme.colors.bg);
  console.assert(textContrast >= 4.5, `Theme ${theme.id} fails contrast requirement`);
});
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Form Validation Consistency

*For any* form field with validation rules, when the field value changes, the validation result should be deterministic and consistent—the same value should always produce the same validation result regardless of when or how many times validation is performed.

**Validates: Requirements 1.1, 4.2, 4.3, 4.4**

### Property 2: Skeleton Layout Preservation

*For any* component with a skeleton loader, the skeleton dimensions should exactly match the loaded content dimensions to ensure zero Cumulative Layout Shift (CLS = 0).

**Validates: Requirements 2.2**

### Property 3: Image Fallback Cascade

*For any* image load attempt, if the preferred format fails, the system should attempt the next format in the cascade (AVIF → WebP → JPEG/PNG → fallback placeholder) until a displayable image is found or all options are exhausted.

**Validates: Requirements 2.4**

### Property 4: Breadcrumb Path Completeness

*For any* page with breadcrumb navigation, the breadcrumb path should include all ancestor pages from root to current page, with no missing intermediate levels.

**Validates: Requirements 6.1**

### Property 5: Scroll Progress Accuracy

*For any* scrollable content, the scroll progress percentage should be calculated as (scrollTop / (scrollHeight - clientHeight)) × 100, ensuring the indicator reaches exactly 100% when scrolled to the bottom.

**Validates: Requirements 3.2**

### Property 6: Reading Time Calculation

*For any* article content, the reading time calculation should be consistent—the same word count and reading speed should always produce the same estimated time, rounded up to the nearest minute.

**Validates: Requirements 3.1**

### Property 7: Related Articles Relevance

*For any* blog post, the related articles should be sorted by relevance score in descending order, where relevance is calculated consistently from the same matching algorithm (category + tags + recency).

**Validates: Requirements 3.5**

### Property 8: Tooltip Viewport Boundary Detection

*For any* tooltip, if the default positioning would cause overflow beyond the viewport edges, the tooltip should flip to the opposite side or adjust alignment to remain fully visible within the viewport.

**Validates: Requirements 10.4**

### Property 9: Filter Badge Synchronization

*For any* active filter set, the displayed filter badges should be in one-to-one correspondence with the active filters in the state—adding a filter adds a badge, removing a badge removes the corresponding filter, and clearing all badges clears all filters.

**Validates: Requirements 9.2, 9.4**

### Property 10: Error State Retry Consistency

*For any* error state with a retry mechanism, retrying should re-execute the original failed operation with the same parameters, and should handle repeated failures gracefully (no infinite loops).

**Validates: Requirements 5.3**

### Property 11: Keyboard Navigation Completeness

*For any* page or modal, all interactive elements should be reachable via keyboard navigation in logical reading order, and pressing Tab from the last element should cycle back to the first element (or exit the modal).

**Validates: Requirements 7.2, 7.4**

### Property 12: ARIA Label Presence

*For any* interactive element without visible text (icon-only buttons, decorative images that convey meaning), there should exist a corresponding ARIA label (`aria-label` or `aria-labelledby`) that provides equivalent text content for screen readers.

**Validates: Requirements 7.1**

### Property 13: Color Contrast Compliance

*For any* text element on any theme, the contrast ratio between text color and background color should be at least 4.5:1 for normal text or 3:1 for large text (18pt+), ensuring WCAG AA compliance.

**Validates: Requirements 7.3**

### Property 14: Loading State Transition

*For any* asynchronous data fetch, the system should transition through loading states in the order: idle → loading → (success | error), never skipping states or transitioning in reverse order.

**Validates: Requirements 2.1, 2.5, 8.1**

### Property 15: Toast Auto-Dismiss Timing

*For any* toast notification with a non-zero duration, the toast should automatically dismiss exactly after the specified duration (±50ms tolerance), unless manually dismissed earlier by the user.

**Validates: Requirements 1.2**

### Property 16: Empty State Variant Matching

*For any* empty data scenario, the displayed empty state variant should match the context: `no-data` for zero items in database, `no-results` for zero items after filtering/search, ensuring users understand why content is empty.

**Validates: Requirements 5.1, 5.2**

### Property 17: Progressive Image Load Order

*For any* page with multiple images, above-the-fold images with `priority` flag should begin loading immediately, while below-the-fold images should only begin loading when they approach the viewport (within 350px margin).

**Validates: Requirements 8.1, 8.2, 8.3**

### Property 18: Table of Contents Synchronization

*For any* article with table of contents, the active section indicator should always highlight the section that is most visible in the viewport (top of section ≤ viewport center), updating as the user scrolls.

**Validates: Requirements 3.4**

### Property 19: Micro-Interaction Animation Completion

*For any* micro-interaction animation (ripple, scale, glow, etc.), the animation should complete within the specified duration (default 200ms) before allowing the next interaction, preventing animation stacking.

**Validates: Requirements 1.3**

### Property 20: Bilingual Content Consistency

*For any* UI text element supporting bilingual display, switching language should update all visible text immediately without requiring page reload, maintaining the user's current position and state.

**Validates: Requirements 1.1, 1.2, 3.1, 4.1, 4.3, 5.1, 5.2, 6.1, 10.1**

## Testing Strategy

### Unit Testing Approach

The system will use a dual testing strategy combining traditional example-based unit tests with property-based tests for critical validation logic.

**Unit Tests (Example-Based):**
- Use Jest + React Testing Library
- Focus on specific examples and edge cases
- Test component rendering, user interactions, and state changes
- Target coverage: 80%+ for component logic

**Property-Based Tests:**
- Use `fast-check` library for TypeScript/JavaScript
- Test universal properties across generated inputs
- Configure tests to run minimum 100 iterations per property
- Focus on validation logic, calculations, and algorithms

**Property Test Examples:**

```typescript
import fc from 'fast-check';

// Feature: ux-ui-improvements, Property 1: Form Validation Consistency
describe('FormValidator - Validation Consistency', () => {
  it('should produce consistent validation results for the same input', () => {
    fc.assert(
      fc.property(
        fc.emailAddress(),
        fc.array(fc.constantFrom('required', 'email', 'minLength', 'maxLength')),
        (email, ruleTypes) => {
          const rules = ruleTypes.map(type => ({ type, message: { id: 'Error', en: 'Error' } }));
          
          // Run validation twice
          const result1 = validateField(email, rules);
          const result2 = validateField(email, rules);
          
          // Results should be identical
          expect(result1.isValid).toBe(result2.isValid);
          expect(result1.errors).toEqual(result2.errors);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: ux-ui-improvements, Property 6: Reading Time Calculation
describe('ReadingTime - Calculation Consistency', () => {
  it('should calculate consistent reading time for the same content', () => {
    fc.assert(
      fc.property(
        fc.lorem({ maxCount: 100 }),
        fc.integer({ min: 150, max: 300 }),
        (content, wpm) => {
          const time1 = calculateReadingTime(content, wpm);
          const time2 = calculateReadingTime(content, wpm);
          
          expect(time1).toBe(time2);
          expect(time1).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: ux-ui-improvements, Property 5: Scroll Progress Accuracy
describe('ScrollProgress - Percentage Calculation', () => {
  it('should calculate 100% progress when scrolled to bottom', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 500, max: 5000 }),
        fc.integer({ min: 300, max: 800 }),
        (scrollHeight, clientHeight) => {
          const scrollTop = scrollHeight - clientHeight;
          const progress = (scrollTop / (scrollHeight - clientHeight)) * 100;
          
          expect(progress).toBe(100);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: ux-ui-improvements, Property 13: Color Contrast Compliance
describe('Theme Colors - Contrast Compliance', () => {
  it('should maintain minimum 4.5:1 contrast for text in all themes', () => {
    Object.values(THEME_CONFIGS).forEach(theme => {
      const contrast = getContrastRatio(theme.colors.text, theme.colors.bg);
      expect(contrast).toBeGreaterThanOrEqual(4.5);
    });
  });
});
```

### Integration Testing

**Critical User Flows:**
1. Contact form submission with validation errors → corrections → success
2. Project filtering → no results empty state → clear filters → results displayed
3. Blog post scroll → table of contents updates → back to top button appears → click → scroll to top
4. Image loading with network throttling → placeholder → full image load → fallback on error

**Tools:** Playwright for E2E testing

### Accessibility Testing

**Automated Testing:**
- Run axe-core in CI pipeline for every build
- Pa11y CI for regression detection
- Lighthouse accessibility score >95

**Manual Testing Checklist:**
- [ ] Keyboard navigation through all interactive elements
- [ ] Screen reader testing (NVDA on Windows, VoiceOver on Mac)
- [ ] Color contrast verification with Chrome DevTools
- [ ] Focus indicator visibility in all themes
- [ ] ARIA label presence and accuracy
- [ ] No keyboard traps in modals/dropdowns

### Performance Testing

**Continuous Monitoring:**
- Lighthouse CI in GitHub Actions
- CLS, LCP, FID tracking before/after each PR
- Bundle size monitoring with bundlesize.io

**Acceptance Criteria:**
- CLS < 0.1 (target: <0.02)
- LCP < 2.5s
- FID < 100ms
- TTI < 3.8s
- No individual bundle >100KB gzipped

## Migration Strategy

### Gradual Rollout Plan

**Phase 1 (Foundation):**
- Deploy state components (EmptyState, ErrorState, LoadingState)
- Update error handling across existing components
- No user-facing changes (internal refactoring)

**Phase 2 (Visual Feedback):**
- Enable enhanced form validation on contact form
- Add toast notifications for form submissions
- Enable micro-interactions on buttons

**Phase 3 (Loading Experience):**
- Roll out ProgressiveImage component for project images
- Enhance skeleton loaders
- Add ContentLoader to project/certificate lists

**Phase 4 (Navigation & Blog):**
- Enable breadcrumbs on detail pages
- Add scroll progress to blog posts
- Enable ReadingTime, TableOfContents, RelatedArticles

**Phase 5 (Polish & Accessibility):**
- Enable all interactive features (tooltips, filter badges)
- Complete accessibility audit and fixes
- Performance optimization pass

### Backward Compatibility

**Breaking Changes:** None (all new features are additions)

**Deprecations:** None

**Migration Guide:**
1. No migration needed for existing components
2. Opt-in to new features by importing and using new components
3. Existing components continue to work unchanged

## Documentation Requirements

### Component Documentation

Each component must have:
- JSDoc comments with usage examples
- Props interface with descriptions
- Theme support notes
- Accessibility notes
- Storybook story demonstrating all variants

**Example:**
```typescript
/**
 * EmptyState - Displays a consistent empty state UI with illustration, message, and optional CTA.
 * 
 * @example
 * <EmptyState
 *   variant="no-results"
 *   title={{ id: "Tidak ada hasil", en: "No results" }}
 *   description={{ id: "Coba kata kunci lain", en: "Try different keywords" }}
 *   action={{
 *     label: { id: "Hapus filter", en: "Clear filters" },
 *     onClick: handleClearFilters
 *   }}
 * />
 * 
 * @theme-support All 8 themes (dark, light, catppuccin, sunset, liquid, ramadan, imlek, natal)
 * @accessibility Semantic HTML, ARIA labels, keyboard accessible CTA button
 */
export function EmptyState(props: EmptyStateProps) {
  // ... implementation
}
```

### Developer Guide

Create `docs/ux-ui-components.md` with:
- Overview of component systems
- Common usage patterns
- Theme integration guide
- Accessibility checklist
- Performance best practices
- Troubleshooting guide

### User-Facing Documentation

Update website sections:
- About page: mention accessibility features
- Privacy page: document any new analytics (if applicable)
- Help/FAQ: keyboard shortcuts reference

## Security Considerations

### Input Validation

**Client-side validation:**
- Sanitize HTML in user-generated content (blog comments, etc.)
- Validate email format with regex
- Enforce max length limits
- Escape special characters in error messages

**Server-side validation:**
- Never trust client-side validation alone
- Re-validate all form inputs on server
- Use Firebase security rules for Firestore writes

### XSS Prevention

```typescript
// Safe HTML rendering
import DOMPurify from 'isomorphic-dompurify';

function SafeHTML({ html }: { html: string }) {
  const sanitized = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'a', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: ['href', 'title']
  });
  
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
}
```

### Content Security Policy

No changes needed to existing CSP—new components use inline styles (Tailwind) and existing script sources.

## Deployment Strategy

### Pre-Deployment Checklist

- [ ] All unit tests passing (>80% coverage)
- [ ] All property-based tests passing (100 iterations each)
- [ ] Lighthouse scores meet targets (Performance >90, Accessibility >95)
- [ ] Cross-browser testing complete (Chrome, Firefox, Safari, Edge)
- [ ] Mobile testing complete (iOS Safari, Android Chrome)
- [ ] Accessibility audit complete (WCAG 2.1 AA)
- [ ] Bundle size within budget (+30KB max)
- [ ] No console errors in production build

### Deployment Process

1. **Build and Test:**
   ```bash
   npm run build
   npm run test
   npm run test:e2e
   npm run lighthouse:ci
   ```

2. **Preview Deployment:**
   - Deploy to Firebase preview channel
   - Manual QA testing on preview URL
   - Stakeholder review and approval

3. **Production Deployment:**
   - Deploy to Firebase App Hosting production
   - Monitor Core Web Vitals in real-time
   - Check error tracking (Sentry/similar)
   - Verify all pages load correctly

4. **Post-Deployment:**
   - Monitor analytics for increased engagement
   - Track form submission success rate
   - Monitor error rates for new components
   - Gather user feedback

### Rollback Plan

**If critical issues arise:**
1. Revert to previous deployment via Firebase hosting rollback
2. Disable problematic features via feature flags (if implemented)
3. Investigate and fix issues in development
4. Re-deploy after fixes verified

### Feature Flags (Optional Enhancement)

```typescript
// Feature flag configuration
const FEATURE_FLAGS = {
  enableEnhancedForms: true,
  enableProgressiveImages: true,
  enableTableOfContents: true,
  enableFilterBadges: true,
  // ... etc
};

// Usage in components
{FEATURE_FLAGS.enableEnhancedForms && (
  <FormValidator {...props} />
)}
```

Benefits:
- Enable/disable features without redeployment
- A/B testing capability
- Gradual rollout per user segment
- Quick disabling if issues arise

## Conclusion

This design document provides a comprehensive technical foundation for implementing the UX/UI improvements to the portfolio website. The architecture prioritizes:

1. **Reusability:** Component-based design for DRY principle
2. **Performance:** Zero impact on Core Web Vitals, optimized loading
3. **Accessibility:** WCAG 2.1 AA compliance, keyboard and screen reader support
4. **Maintainability:** Clear interfaces, comprehensive testing, thorough documentation
5. **Scalability:** Modular structure allows easy addition of future features

The implementation follows existing architectural patterns (Server Components, ISR, lazy loading) while introducing new component systems that integrate seamlessly with the current theme and language infrastructure.

**Next Steps:**
1. Review and approve design document
2. Begin Phase 1 implementation (Foundation Components)
3. Set up testing infrastructure (property-based tests, Lighthouse CI)
4. Create Storybook for component development and documentation
5. Iterate based on user feedback and analytics
