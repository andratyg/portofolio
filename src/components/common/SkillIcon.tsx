"use client";

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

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

/**
 * High-definition, authentic vector tech brand SVGs.
 * Designed with transparent backgrounds and official brand colors so icons look
 * flawless on both dark & light themes. Avoids `<mask>`/`<linearGradient>` `id`
 * attributes so multiple icons on the same page never collide.
 */
function renderCanonicalTechSVG(key: string, size: number, className?: string): React.ReactNode | null {
  // JavaScript
  if (key === 'javascript' || key === 'js') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <rect width="24" height="24" rx="4" fill="#F7DF1E" />
        <path
          d="M6.4 18.4l1.5-.9c.3.5.6 1 1.2 1 .6 0 1-.3 1-1.3v-6.6H12v6.7c0 2-1.2 3-2.9 3-1.5 0-2.3-.8-2.7-1.9zm6.7-.2l1.5-.9c.4.7.9 1.2 1.8 1.2.8 0 1.3-.4 1.3-.9 0-.6-.5-.9-1.4-1.3l-.5-.2c-1.4-.6-2.3-1.3-2.3-2.9 0-1.4 1.1-2.5 2.8-2.5 1.2 0 2.1.4 2.7 1.5l-1.5.9c-.3-.6-.7-.8-1.2-.8-.6 0-.9.4-.9.8 0 .6.4.8 1.2 1.2l.5.2c1.6.7 2.6 1.4 2.6 3 0 1.7-1.3 2.7-3.2 2.7-1.8 0-2.9-.9-3.4-2z"
          fill="#000000"
        />
      </svg>
    );
  }

  // TypeScript
  if (key === 'typescript' || key === 'ts') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <rect width="24" height="24" rx="4" fill="#3178C6" />
        <path
          d="M6.5 11.2h6.2V13h-2.1v6.8h-2V13H6.5v-1.8zm7 6.7l1.5-.9c.4.7.9 1.2 1.8 1.2.8 0 1.3-.4 1.3-.9 0-.6-.5-.9-1.4-1.3l-.5-.2c-1.4-.6-2.3-1.3-2.3-2.8 0-1.4 1.1-2.4 2.7-2.4 1.2 0 2 .4 2.6 1.5l-1.4.9c-.3-.6-.7-.8-1.2-.8-.6 0-.9.4-.9.8 0 .6.4.8 1.2 1.1l.5.2c1.6.7 2.5 1.4 2.5 2.9 0 1.7-1.3 2.6-3.1 2.6-1.8 0-2.8-.8-3.3-1.9z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // C#
  if (key === 'csharp') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <path d="M12 1.8l8.8 5.1v10.2L12 22.2l-8.8-5.1V6.9L12 1.8z" fill="#68217A" />
        <path d="M12 1.8L3.2 6.9v10.2L12 12l8.8-5.1L12 1.8z" fill="#9B4F96" />
        <path
          d="M12.3 9.4a3.8 3.8 0 100 5.2"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="butt"
        />
        <path
          d="M15.3 9.6l-.5 4.8M17.3 9.6l-.5 4.8M13.9 11h4.2M13.7 13h4.2"
          stroke="#FFFFFF"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // PHP
  if (key === 'php') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <ellipse cx="12" cy="12" rx="11" ry="6.5" fill="#777BB4" />
        <path
          d="M4.6 15.6l1.1-5.2h2c1.1 0 1.7.6 1.5 1.7-.2 1.1-1 1.7-2.1 1.7h-1l-.4 1.8H4.6zm1.7-2.8h.8c.5 0 .8-.2.9-.7.1-.4-.1-.7-.6-.7h-.8l-.3 1.4zm3.5 1l1.1-5.4H12l-.4 2H13c1 0 1.5.5 1.3 1.5l-.4 1.9h-1.1l.4-1.8c.1-.4 0-.6-.5-.6h-.9l-.5 2.4H9.8zm5 1.8l1.1-5.2h2c1.1 0 1.7.6 1.5 1.7-.2 1.1-1 1.7-2.1 1.7h-1l-.4 1.8h-1.1zm1.7-2.8h.8c.5 0 .8-.2.9-.7.1-.4-.1-.7-.6-.7h-.8l-.3 1.4z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // GitHub
  if (key === 'github') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none text-current", className)}
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        />
      </svg>
    );
  }

  // Vercel
  if (key === 'vercel') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none text-current", className)}
        fill="currentColor"
      >
        <path d="M12 2.5L23 21.5H1L12 2.5Z" />
      </svg>
    );
  }

  // React / React.js
  if (key === 'react' || key === 'reactjs') {
    return (
      <svg
        viewBox="-11.5 -10.23 23 20.46"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <circle cx="0" cy="0" r="2.05" fill="#61DAFB" />
        <g stroke="#61DAFB" strokeWidth="1" fill="none">
          <ellipse rx="11" ry="4.2" />
          <ellipse rx="11" ry="4.2" transform="rotate(60)" />
          <ellipse rx="11" ry="4.2" transform="rotate(120)" />
        </g>
      </svg>
    );
  }

  // Next.js
  if (key === 'nextjs' || key === 'next') {
    return (
      <svg
        viewBox="0 0 180 180"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <circle cx="90" cy="90" r="90" fill="#000000" />
        <path
          d="M149.5 157.5L69.1 54H54v72h12.1V69.4L140 164.8c3.3-2.2 6.5-4.7 9.5-7.3z"
          fill="#FFFFFF"
        />
        <rect x="115" y="54" width="12" height="72" fill="#FFFFFF" />
      </svg>
    );
  }

  // Tailwind CSS
  if (key === 'tailwind' || key === 'tailwindcss') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="#38BDF8"
      >
        <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z" />
      </svg>
    );
  }

  // Laravel
  if (key === 'laravel') {
    return (
      <svg
        viewBox="1.7 0.5 24 23"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="#FF2D20"
      >
        <path d="M8.2 2.3L2.5 5.6v12.8l5.7 3.3 5.7-3.3V5.6L8.2 2.3zm.1 2.2l3.8 2.2-3.8 2.2-3.8-2.2 3.8-2.2zM4.4 7.9l3.4 2v7.7l-3.4-2V7.9zm8.5 7.7l-3.4 2v-7.7l3.4-2v7.7zm8.6-6.4l-3.4-2 3.4-2 3.4 2-3.4 2zm-4.4 1.2l3.4 2v5.3l-3.4-2v-5.3zm4.4 7.3l-3.4 2v-5.3l3.4-2v5.3z" />
      </svg>
    );
  }

  // Node.js
  if (key === 'node' || key === 'nodejs') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="#5FA04E"
      >
        <path d="M12 2l9.5 5.5v11L12 24l-9.5-5.5v-11L12 2zm0 2.3L4.5 8.6v6.8L12 19.7l7.5-4.3V8.6L12 4.3z" />
      </svg>
    );
  }

  // HTML / HTML5
  if (key === 'html' || key === 'html5') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <path d="M3 2l1.8 17.5L12 22l7.2-2.5L21 2H3z" fill="#E34F26" />
        <path d="M12 3.8v16.4l5.6-1.9L19.2 3.8H12z" fill="#EF652A" />
        <path d="M12 7.7H7.7l.3 3.4H12V7.7zm0 6.6H9.7l-.2-2.1H7.5l.4 4.5L12 18v-3.7z" fill="#ECECEC" />
        <path d="M12 7.7h4.3l-.4 4.5H12v2.1h2.2l-.2 2.4-2 .5v1.2l3.8-1 .5-6.3H12V7.7z" fill="#FFFFFF" />
      </svg>
    );
  }

  // CSS / CSS3
  if (key === 'css' || key === 'css3') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <path d="M3 2l1.8 17.5L12 22l7.2-2.5L21 2H3z" fill="#1572B6" />
        <path d="M12 3.8v16.4l5.6-1.9L19.2 3.8H12z" fill="#33A9DC" />
        <path
          d="M7.2 7.5H12v2.1H7.4l-.2-2.1zm.4 4.2H12v2.1H7.8l-.2-2.1zm.3 3.1H10l.2 1.7 1.8.5v2.2l-3.8-1.1-.3-3.3z"
          fill="#ECECEC"
        />
        <path
          d="M12 7.5h4.8l-.9 10.6-3.9 1.1V17l1.8-.5.2-2.7H12v-2.1h2.3l.2-2.1H12V7.5z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // Git
  if (key === 'git') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="#F05032"
      >
        <path d="M21.707 10.293L13.707 2.293a1 1 0 00-1.414 0L9.414 5.172l2.368 2.368a2.5 2.5 0 013.144 3.144l2.586 2.586a2.5 2.5 0 11-1.414 1.414l-2.5-2.5a2.5 2.5 0 01-3.23-3.23L7.998 6.586 2.293 12.293a1 1 0 000 1.414l8 8a1 1 0 001.414 0l10-10a1 1 0 000-1.414zM16.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
      </svg>
    );
  }

  // Firebase
  if (key === 'firebase') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <path d="M4.5 17.5L6.8 3.2a.5.5 0 01.9-.2l3.1 5.9-6.3 8.6z" fill="#FFA000" />
        <path d="M12.5 9l-1.7-3.3a.5.5 0 00-.9 0L4.5 17.5 12.5 9z" fill="#F57C00" />
        <path d="M19.5 17.5l-6-14a.5.5 0 00-.9-.1L4.5 17.5 12 21.6a1 1 0 00.9 0l6.6-4.1z" fill="#FFCA28" />
      </svg>
    );
  }

  // Python
  if (key === 'python') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <path
          d="M11.9 2c-5 0-4.7 2.2-4.7 2.2l.1 2.3h4.7v.7H5.2S2 6.8 2 11.9s2.8 5 2.8 5l1.7-.1v-2.4s-.1-2.8 2.8-2.8h4.8s2.7 0 2.7-2.7V4.7S17 2 11.9 2zm-2.6 1.5a.9.9 0 110 1.8.9.9 0 010-1.8z"
          fill="#3776AB"
        />
        <path
          d="M12.1 22c5 0 4.7-2.2 4.7-2.2l-.1-2.3H12v-.7h6.8s3.2.4 3.2-4.7-2.8-5-2.8-5l-1.7.1v2.4s.1 2.8-2.8 2.8h-4.8s-2.7 0-2.7 2.7v4.2s-.1 2.7 4.9 2.7zm2.6-1.5a.9.9 0 110-1.8.9.9 0 010 1.8z"
          fill="#FFD438"
        />
      </svg>
    );
  }

  // MySQL (Sakila dolphin + wave)
  if (key === 'mysql') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <path
          d="M3 12.8c2.2-1.8 5.2-4.6 9.2-8 .4-.3.8 0 .7.5l-.6 2c2 1.2 4.3 3.4 5.5 7.4l3.2 1.2-2.4.8-.2 2.8-1.9-2.8c-1-2.3-2.1-3.5-2.9-4.1l-1 2.7-1.4-2.8c-1.8-.3-3.4.1-4.8.7-1.3.5-2.6.5-3.4-.4z"
          fill="#00758F"
        />
        <path
          d="M4.5 20.2c4.8-1.6 10.2-1.6 15 0"
          stroke="#F29111"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // PostgreSQL
  if (key === 'postgres' || key === 'postgresql') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="#4169E1"
      >
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16.93V18h-2v.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v-.07zM17.9 8.2A7.95 7.95 0 0119 12c0 3.72-2.56 6.85-6 7.74V14l4-4v-.5c0-.46-.11-.9-.3-1.3z" />
      </svg>
    );
  }

  // MongoDB
  if (key === 'mongodb') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="#47A248"
      >
        <path d="M12 1.5C11.5 2.8 8 9.5 8 13.5c0 3.4 2 5.5 4 6.8 2-1.3 4-3.4 4-6.8 0-4-3.5-10.7-4-12zm-.4 1.6c.1.3 3.6 7.8 3.6 10.4 0 2.5-1.4 4.3-3.2 5.3V3.1z" />
      </svg>
    );
  }

  // Docker
  if (key === 'docker') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="#2496ED"
      >
        <path d="M13 8h2v2h-2zm-3 0h2v2h-2zm-3 0h2v2H7zm6-3h2v2h-2zm-3 0h2v2h-2zm-3 0h2v2H7zm9 3h2v2h-2zm3 0h2v2h-2zm-9 6c-3.5 0-6.7 1.5-8.8 4 1.3.8 2.8 1.2 4.4 1.2 4.8 0 8.8-3.4 9.6-8-.6.2-1.3.3-2 .3-1.2 0-2.3-.4-3.2-1.1v3.6z" />
      </svg>
    );
  }

  // Figma
  if (key === 'figma') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <path d="M8 2h4v5H8a2.5 2.5 0 010-5z" fill="#F24E1E" />
        <path d="M12 2h4a2.5 2.5 0 010 5h-4V2z" fill="#FF7262" />
        <path d="M8 7h4v5H8a2.5 2.5 0 010-5z" fill="#A259FF" />
        <path d="M12 7h4a2.5 2.5 0 010 5h-4V7z" fill="#1ABCFE" />
        <path d="M8 12h4v5a2.5 2.5 0 01-4 0v-5z" fill="#0ACF83" />
      </svg>
    );
  }

  // Framer / Framer Motion
  if (key === 'framer' || key === 'framermotion') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none text-current", className)}
        fill="currentColor"
      >
        <path d="M4 2h16v6.5h-8L4 2zm0 6.5h8l8 6.5H4V8.5zm0 6.5h8V22l-8-7z" />
      </svg>
    );
  }

  // Vite
  if (key === 'vite') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <path
          d="M21.2 3.8l-9 16.5a.6.6 0 01-1.1 0l-8.3-15a.6.6 0 01.6-.9l8.6 1.6a.6.6 0 00.2 0l8.4-2.8a.6.6 0 01.6.6z"
          fill="#41D1FF"
        />
        <path
          d="M14.5 2.5l-6.2 1.2L7 11.5l3.8-.7L9.5 17l6.8-9.8-3.6.7 1.8-5.4z"
          fill="#FFD02F"
        />
      </svg>
    );
  }

  // Vue / Vue.js
  if (key === 'vue' || key === 'vuejs') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <path d="M2 3h3.5L12 14.5 18.5 3H22L12 21 2 3z" fill="#42B883" />
        <path d="M6.5 3h3.5L12 7.5 14 3h3.5L12 12.5 6.5 3z" fill="#35495E" />
      </svg>
    );
  }

  // Bootstrap
  if (key === 'bootstrap') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="none"
      >
        <rect width="24" height="24" rx="5" fill="#7952B3" />
        <path
          d="M8.5 6.5h3.8c1.6 0 2.7.8 2.7 2.1 0 1-.6 1.7-1.5 1.9 1.2.3 1.9 1.1 1.9 2.3 0 1.5-1.2 2.4-3 2.4H8.5V6.5zm2.1 3.5h1.5c.6 0 1-.3 1-.8s-.4-.8-1-.8h-1.5v1.6zm0 3.4h1.7c.7 0 1.1-.3 1.1-.9s-.4-.9-1.1-.9h-1.7v1.8z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  // WordPress
  if (key === 'wordpress' || key === 'wp') {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden="true"
        className={cn("shrink-0 select-none", className)}
        fill="#21759B"
      >
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-8.2 10c0-1.4.37-2.7 1-3.8l4.4 12c-3.2-1.5-5.4-4.6-5.4-8.2zm8.2 8.2c-.8 0-1.6-.1-2.4-.3l2.8-8.1 2.9 7.9c-1 .3-2.1.5-3.3.5zm1.1-12.7c.5 0 .9-.1.9-.1l-.4-1.2c-.1 0-.4.1-.8.1-1.3 0-2.2-.6-2.2-1.7 0-.5.2-1 .5-1.5L9.6 17l3.7-9.5zm5.1 4.5l-3.3 9.7c2.6-1.4 4.5-4 4.8-7.1-.4-.8-.9-1.7-1.5-2.6z" />
      </svg>
    );
  }

  return null;
}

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
    (normalizedName ? renderCanonicalTechSVG(normalizedName, size, className) : null) ||
    (normalizedIcon ? renderCanonicalTechSVG(normalizedIcon, size, className) : null) ||
    renderCanonicalTechSVG(extractCanonicalKey(name), size, className) ||
    (!isUrlIcon && typeof icon === 'string'
      ? renderCanonicalTechSVG(extractCanonicalKey(icon), size, className)
      : null);

  if (canonicalSVG) {
    return canonicalSVG;
  }

  // Also check if icon URL itself contains a known tech keyword
  if (typeof icon === 'string' && (icon.startsWith('http') || icon.startsWith('/'))) {
    const urlLower = icon.toLowerCase();
    if (urlLower.includes('csharp') || urlLower.includes('c-sharp') || urlLower.includes('c%23')) {
      const svg = renderCanonicalTechSVG('csharp', size, className);
      if (svg) return svg;
    }
    for (const techKey of [
      'javascript', 'typescript', 'php', 'github', 'vercel', 'react', 'nextjs',
      'laravel', 'tailwind', 'nodejs', 'html', 'css', 'git', 'firebase', 'python',
      'mysql', 'postgresql', 'mongodb', 'docker', 'figma', 'framer', 'vite',
      'vue', 'bootstrap', 'wordpress',
    ]) {
      if (urlLower.includes(techKey)) {
        const svg = renderCanonicalTechSVG(techKey, size, className);
        if (svg) return svg;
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
