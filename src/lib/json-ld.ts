/**
 * JSON for a <script type="application/ld+json"> tag. JSON.stringify leaves "<"
 * as is, so a title containing "</script>" would end the tag and let the rest
 * run as HTML. Escaping "<" keeps the JSON identical for parsers.
 */
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
