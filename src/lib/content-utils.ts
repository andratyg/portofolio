/**
 * Content analysis utilities for the blog system.
 *
 * Provides reading time estimation, heading extraction for table-of-contents
 * generation, and relevance scoring for related-article recommendations.
 *
 * Requirements: 3.1, 3.4, 3.5
 */

import type { TOCItem } from '@/types/ui';
import type { BlogPost } from '@/lib/types';

// ---------------------------------------------------------------------------
// Reading Time
// ---------------------------------------------------------------------------

/**
 * Estimates reading time for a given piece of content.
 *
 * @param content - Raw text or HTML string.
 * @param wpm     - Words per minute; defaults to 200.
 * @returns       Estimated minutes to read, rounded up to the nearest integer.
 *                Always returns at least 1.
 */
export function calculateReadingTime(content: string, wpm: number = 200): number {
  // Strip HTML tags so markup doesn't inflate word count.
  const text = content.replace(/<[^>]+>/g, '');
  // Split on whitespace and discard empty tokens.
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  // Round up so even very short articles show "1 min".
  return Math.ceil(wordCount / wpm);
}

// ---------------------------------------------------------------------------
// Heading Extraction / Table of Contents
// ---------------------------------------------------------------------------

/**
 * Generates a URL-safe anchor ID from a heading's text content.
 *
 * Rules:
 *  - Lowercase everything.
 *  - Replace runs of non-alphanumeric characters with a single hyphen.
 *  - Strip leading and trailing hyphens.
 *
 * @param text - Raw heading text.
 * @returns    Slugified string suitable for use as an HTML `id`.
 */
function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Parses an HTML string and returns one {@link TOCItem} per `h1`–`h3` element,
 * preserving document order.
 *
 * Duplicate anchor IDs are made unique by appending a `-2`, `-3`, … suffix.
 *
 * @param html - Article HTML (may contain other tags which are ignored).
 * @returns    Array of TOC items in document order.
 */
export function extractHeadings(html: string): TOCItem[] {
  const headingPattern = /<h([1-3])[^>]*>([\s\S]*?)<\/h[1-3]>/gi;
  const tagPattern = /<[^>]+>/g;

  const items: TOCItem[] = [];
  // Track used IDs to ensure uniqueness across the document.
  const usedIds = new Map<string, number>();

  let match: RegExpExecArray | null;
  while ((match = headingPattern.exec(html)) !== null) {
    const level = parseInt(match[1], 10);
    // Strip any inline HTML inside the heading (e.g. <strong>, <em>, <a>).
    const text = match[2].replace(tagPattern, '').trim();

    if (!text) continue; // Skip empty headings.

    const baseId = slugifyHeading(text) || `heading-${items.length + 1}`;

    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    // First occurrence keeps the plain ID; subsequent ones get a numeric suffix.
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    items.push({ id, level, text });
  }

  return items;
}

// ---------------------------------------------------------------------------
// Related-Article Relevance Scoring
// ---------------------------------------------------------------------------

/**
 * A locally extended version of {@link BlogPost} that adds the `category` and
 * numeric `publishedAt` fields required by the relevance algorithm.
 *
 * The existing {@link BlogPost} stores `publishedAt` as an ISO date string.
 * When scoring, callers should pass timestamps (milliseconds since epoch).
 * This type accepts both forms for flexibility; the algorithm handles the
 * conversion internally.
 */
export interface ScoredBlogPost extends Partial<Omit<BlogPost, 'publishedAt'>> {
  /** Category used for the +3 same-category bonus. */
  category?: string;
  /**
   * Publication date as either a Unix timestamp (ms) or an ISO date string.
   * Numbers are used directly; strings are parsed via `Date.parse`.
   */
  publishedAt?: number | string;
}

/**
 * Calculates a relevance score for `article` relative to a reference set of
 * `tags` and `category`.  Higher scores indicate closer relevance.
 *
 * Scoring breakdown:
 *  - **+3** if `article.category` matches the reference `category`.
 *  - **+1** for each tag in `article.tags` that also appears in `tags`.
 *  - **+2** if the article was published within the last 30 days (recency boost).
 *
 * @param article  - Candidate article to score.
 * @param tags     - Tags from the reference (current) article.
 * @param category - Category of the reference (current) article.
 * @returns        Non-negative integer relevance score.
 */
export function calculateRelevanceScore(
  article: ScoredBlogPost,
  tags: string[],
  category: string
): number {
  let score = 0;

  // +3 points for same category.
  if (article.category === category) score += 3;

  // +1 point per matching tag.
  const matchingTags = (article.tags ?? []).filter(tag => tags.includes(tag));
  score += matchingTags.length;

  // +2 points if published within the last 30 days (recency boost).
  if (article.publishedAt !== undefined && article.publishedAt !== null) {
    const publishedMs =
      typeof article.publishedAt === 'number'
        ? article.publishedAt
        : Date.parse(article.publishedAt as string);

    if (!isNaN(publishedMs)) {
      const daysSincePublished = (Date.now() - publishedMs) / (1000 * 60 * 60 * 24);
      if (daysSincePublished <= 30) score += 2;
    }
  }

  return score;
}
