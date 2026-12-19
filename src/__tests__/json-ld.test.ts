import React from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { JsonLd } from '@/components/common/JsonLd';
import { jsonLdHtml } from '@/lib/json-ld';

describe('JsonLd', () => {
  const sample = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'A </script><script>alert(1)</script> & "B" \'C\'',
    url: 'https://example.com?a=1&b=2',
  };

  it('emits unescaped valid JSON-LD with < escaped in renderToStaticMarkup and renderToString', () => {
    const expected = jsonLdHtml(sample);
    expect(expected).toContain('\\u003c/script>');
    expect(expected).not.toContain('</script>');

    for (const render of [renderToStaticMarkup, renderToString]) {
      const html = render(React.createElement(JsonLd, { data: sample }));
      const match = html.match(/^<script id="[^"]+" type="application\/ld\+json">([\s\S]*)<\/script>$/);
      expect(match, html).not.toBeNull();
      const body = match![1];
      expect(body).toBe(expected);
      expect(body).not.toContain('&quot;');
      expect(body).not.toContain('&amp;');
      expect(body).not.toContain('&lt;');
      expect(JSON.parse(body)).toEqual(sample);
    }
  });
});
