"use client";

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { BRAND_TECH_KEYS, renderBrandTechSVG } from '@/components/common/tech-brand-svgs';

interface SkillIconProps {
  icon?: string;
  name?: string;
  className?: string;
  size?: number;
  fallbackEmoji?: string;
  fallbackText?: string;
}

/**
 * Normalizes text to lower-case alphanumeric without spaces or symbols
 */
function normalizeKey(str: string = ''): string {
  return str
    .toLowerCase()
    .replace(/c\s*#/g, 'csharp')
    .replace(/[^a-z0-9]/g, '');
}

const COMPOUND_TECH_MATCHERS: Array<{ pattern: RegExp; key: string }> = [
  { pattern: /\bgithub\b/, key: 'github' },
  { pattern: /\bvercel\b/, key: 'vercel' },
  { pattern: /\bnext(?:\.?js)?\b/, key: 'nextjs' },
  { pattern: /\breact(?:\.?js)?\b/, key: 'react' },
  { pattern: /\btypescript\b/, key: 'typescript' },
  { pattern: /\bjavascript\b/, key: 'javascript' },
  { pattern: /\btailwind(?:\s*css)?\b/, key: 'tailwind' },
  { pattern: /\bhtml5?\b/, key: 'html5' },
  { pattern: /\bcss3?\b/, key: 'css3' },
  { pattern: /\bvite\b/, key: 'vite' },
  { pattern: /\blaravel\b/, key: 'laravel' },
  { pattern: /\bphp\b/, key: 'php' },
  { pattern: /\bfirebase\b/, key: 'firebase' },
  { pattern: /\bmysql\b/, key: 'mysql' },
  { pattern: /\bgit\b/, key: 'git' },
  { pattern: /(?:^|[\s,&/|(+])c(?:#|sharp)(?:$|[\s,&/|)+])/, key: 'csharp' },
  { pattern: /\bnode(?:\.?js)?\b/, key: 'nodejs' },
  { pattern: /\bpython\b/, key: 'python' },
  { pattern: /\bpostgres(?:ql)?\b/, key: 'postgresql' },
  { pattern: /\bmongodb\b/, key: 'mongodb' },
  { pattern: /\bdocker\b/, key: 'docker' },
  { pattern: /\bfigma\b/, key: 'figma' },
  { pattern: /\bframer(?:\s*motion)?\b/, key: 'framer' },
  { pattern: /\bvue(?:\.?js)?\b/, key: 'vue' },
  { pattern: /\bbootstrap\b/, key: 'bootstrap' },
  { pattern: /\bwordpress\b/, key: 'wordpress' },
  { pattern: /\bsupabase\b/, key: 'supabase' },
  { pattern: /\bcapacitor\b/, key: 'capacitor' },
  { pattern: /(?:\.net|dotnet)(?:\s*framework|\s*core)?\b/, key: 'dotnet' },
  { pattern: /\brust\b/, key: 'rust' },
  { pattern: /\bpowershell\b/, key: 'powershell' },
  { pattern: /\bpostman\b/, key: 'postman' },
  { pattern: /\brecharts\b/, key: 'recharts' },
];

function extractCanonicalKey(raw: string = ''): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  for (const { pattern, key } of COMPOUND_TECH_MATCHERS) {
    if (pattern.test(lower)) return key;
  }
  return '';
}

const URL_TECH_KEYWORDS = [
  ...BRAND_TECH_KEYS.filter((k) => k !== 'csharp'),
  'html',
  'css',
];

export const SkillIcon: React.FC<SkillIconProps> = ({
  icon,
  name = '',
  className,
  size = 24,
  fallbackText = '',
}) => {
  const [hasError, setHasError] = useState(false);

  // 1. Check exact canonical match on name, then non-URL icon key, then compound phrase
  const isUrlIcon =
    typeof icon === 'string' &&
    (icon.startsWith('http://') ||
      icon.startsWith('https://') ||
      icon.startsWith('/') ||
      icon.startsWith('data:image/'));

  const normalizedName = normalizeKey(name);
  const normalizedIcon = typeof icon === 'string' && !isUrlIcon ? normalizeKey(icon) : '';

  const canonicalSVG =
    (normalizedName ? renderBrandTechSVG(normalizedName, size, className) : null) ||
    (normalizedIcon ? renderBrandTechSVG(normalizedIcon, size, className) : null) ||
    renderBrandTechSVG(extractCanonicalKey(name), size, className) ||
    (!isUrlIcon && typeof icon === 'string'
      ? renderBrandTechSVG(extractCanonicalKey(icon), size, className)
      : null);

  if (canonicalSVG) {
    return <>{canonicalSVG}</>;
  }

  // Also check if icon URL itself contains a known tech keyword
  if (typeof icon === 'string' && (icon.startsWith('http') || icon.startsWith('/'))) {
    const urlLower = icon.toLowerCase();
    if (urlLower.includes('csharp') || urlLower.includes('c-sharp') || urlLower.includes('c%23')) {
      const svg = renderBrandTechSVG('csharp', size, className);
      if (svg) return <>{svg}</>;
    }
    for (const techKey of URL_TECH_KEYWORDS) {
      if (urlLower.includes(techKey)) {
        const svg = renderBrandTechSVG(techKey, size, className);
        if (svg) return <>{svg}</>;
      }
    }
  }

  // 2. If it is an image URL (custom / uploaded)
  const isImageUrl = !hasError && isUrlIcon;

  if (isImageUrl) {
    return (
      <div className="relative w-full h-full flex items-center justify-center rounded-lg overflow-hidden bg-white/5 p-0.5">
        <img
          src={icon}
          alt={name || 'Skill Icon'}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          onError={() => setHasError(true)}
          className={cn(
            "rounded-sm object-contain select-none pointer-events-none filter drop-shadow-xs transition-transform duration-300",
            className
          )}
        />
      </div>
    );
  }

  // 3. Fallback or Non-SVG / Non-URL Icon: Render refined 2-letter architectural monogram
  const isEmoji = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1FA00}-\u{1FAFF}]/u.test(String(icon));
  if (hasError || !icon || isEmoji) {
    const initials = name
      ? name.trim().slice(0, 2).toUpperCase()
      : (fallbackText || 'DEV');
    return (
      <span className="w-full h-full rounded-md bg-primary/10 border border-primary/25 text-primary font-mono text-[11px] font-black uppercase tracking-tight select-none flex items-center justify-center shadow-xs">
        {initials}
      </span>
    );
  }

  // 4. Regular short textual string (e.g. '▲', 'TS', 'GO')
  return (
    <span className="font-mono text-xs font-bold leading-none select-none inline-flex items-center justify-center text-foreground">
      {icon}
    </span>
  );
};
