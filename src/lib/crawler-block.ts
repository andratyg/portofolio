/**
 * Crawlers that collect pages for AI model training. robots.txt already tells
 * them to stay away; this refuses them on the server too, for the ones that
 * ignore it. Keep the list in step with the training group in public/robots.txt.
 *
 * AI search crawlers (OAI-SearchBot, ChatGPT-User, Claude-SearchBot,
 * Claude-User, PerplexityBot) and search engines (Googlebot, Bingbot) are not
 * here and are never matched: no token below is part of their user agents.
 */

const TRAINING_CRAWLERS = [
  'gptbot',
  'claudebot',
  'anthropic-ai',
  'claude-web',
  'ccbot',
  'bytespider',
  'meta-externalagent',
  'cohere-training-data-crawler',
  'diffbot',
  'imagesiftbot',
  'omgilibot',
  'img2dataset',
];

export function isTrainingCrawler(userAgent: string | null): boolean {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  return TRAINING_CRAWLERS.some((token) => ua.includes(token));
}
