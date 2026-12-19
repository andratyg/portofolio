'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { jsonLdHtml } from '@/lib/json-ld';

/**
 * Renders a JSON-LD <script> tag that stays raw valid JSON in SSR HTML and
 * avoids Trusted Types sinks (innerHTML / script.textContent) on client
 * soft navigation by inserting a Text node instead.
 */
export function JsonLd({ data }: { data: unknown }) {
  const id = useId();
  const json = jsonLdHtml(data);
  const ref = useRef<HTMLScriptElement>(null);

  const [ssrJson] = useState<string | null>(() => {
    if (typeof document === 'undefined') return json;
    const existing = document.getElementById(id);
    if (existing instanceof HTMLScriptElement && existing.type === 'application/ld+json') {
      return existing.textContent ?? json;
    }
    return null;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || el.textContent === json) return;
    while (el.firstChild) el.removeChild(el.firstChild);
    el.appendChild(document.createTextNode(json));
  }, [json]);

  if (ssrJson !== null) {
    return (
      <script ref={ref} id={id} type="application/ld+json">
        {ssrJson}
      </script>
    );
  }

  return <script ref={ref} id={id} type="application/ld+json" />;
}
