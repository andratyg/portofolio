import * as fc from 'fast-check';
import { describe, test, expect } from 'vitest';
import { extractHeadings, calculateRelevanceScore, type ScoredBlogPost } from '@/lib/content-utils';

describe('Property 18: Table of Contents Synchronization', () => {
  test('extractHeadings returns items in document order with unique IDs', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            level: fc.integer({ min: 1, max: 3 }),
            text: fc.stringMatching(/^[a-zA-Z0-9][a-zA-Z0-9 ]{0,28}[a-zA-Z0-9]$/),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (headings) => {
          const html = headings
            .map((h) => `<h${h.level}>${h.text}</h${h.level}>`)
            .join('\n<p>Some text</p>\n');

          const extracted = extractHeadings(html);
          expect(extracted.length).toBe(headings.length);

          // All IDs must be unique
          const ids = extracted.map((item) => item.id);
          const uniqueIds = new Set(ids);
          expect(uniqueIds.size).toBe(extracted.length);

          // Levels must match
          extracted.forEach((item, i) => {
            expect(item.level).toBe(headings[i].level);
          });
        }
      )
    );
  });
});

describe('Property 7: Related Articles Relevance Ordering', () => {
  const arbitraryPost = fc.record({
    id: fc.uuid(),
    title: fc.string({ minLength: 1 }),
    slug: fc.string({ minLength: 1 }),
    content: fc.string(),
    tags: fc.array(fc.constantFrom('react', 'nextjs', 'typescript', 'tailwind', 'ui')),
    category: fc.constantFrom('frontend', 'backend', 'devops', 'design'),
    publishedAt: fc.integer({ min: Date.now() - 60 * 86400000, max: Date.now() }),
  });

  test('calculateRelevanceScore is deterministic and non-negative', () => {
    fc.assert(
      fc.property(
        arbitraryPost,
        fc.array(fc.string()),
        fc.string(),
        (post, tags, cat) => {
          const s1 = calculateRelevanceScore(post, tags, cat);
          const s2 = calculateRelevanceScore(post, tags, cat);
          return s1 === s2 && s1 >= 0;
        }
      )
    );
  });

  test('sorting by relevance score produces a non-increasing sequence', () => {
    fc.assert(
      fc.property(
        fc.array(arbitraryPost, { minLength: 2, maxLength: 10 }),
        fc.array(fc.constantFrom('react', 'nextjs', 'typescript')),
        fc.constantFrom('frontend', 'backend'),
        (posts, refTags, refCat) => {
          const scored = posts
            .map((p) => ({ post: p, score: calculateRelevanceScore(p, refTags, refCat) }))
            .sort((a, b) => b.score - a.score);

          for (let i = 0; i < scored.length - 1; i++) {
            if (scored[i].score < scored[i + 1].score) return false;
          }
          return true;
        }
      )
    );
  });
});
