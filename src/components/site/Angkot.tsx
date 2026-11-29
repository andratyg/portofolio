import React from 'react';

/**
 * Hand-drawn style Bogor angkot, the site's identity motif (see DESIGN.md).
 * Colors come from CSS variables so the drawing follows the palette.
 */
export function AngkotSide({ className, routeNumber = '01' }: { className?: string; routeNumber?: string }) {
  return (
    <svg viewBox="0 0 160 84" className={className} role="img" aria-label="Angkot">
      <g stroke="rgb(var(--ink))" strokeWidth="3" strokeLinejoin="round">
        {/* body */}
        <path d="M8 58 V30 Q8 18 20 18 H112 Q122 18 128 26 L146 44 Q152 48 152 56 V58 Z" fill="rgb(var(--angkot))" />
        {/* route plate on the roof */}
        <rect x="56" y="6" width="38" height="14" rx="2" fill="rgb(var(--trayek))" />
        {/* windows */}
        <rect x="18" y="26" width="24" height="16" rx="2" fill="rgb(var(--paper))" />
        <rect x="48" y="26" width="24" height="16" rx="2" fill="rgb(var(--paper))" />
        <rect x="78" y="26" width="24" height="16" rx="2" fill="rgb(var(--paper))" />
        <path d="M110 26 H120 Q124 26 127 30 L138 42 H110 Z" fill="rgb(var(--paper))" />
        {/* yellow stripe */}
        <path d="M8 48 H150" stroke="rgb(var(--trayek))" strokeWidth="5" />
        {/* bumper */}
        <path d="M4 58 H156" />
        {/* wheels */}
        <circle cx="36" cy="62" r="11" fill="rgb(var(--ink))" />
        <circle cx="124" cy="62" r="11" fill="rgb(var(--ink))" />
      </g>
      <circle cx="36" cy="62" r="4" fill="rgb(var(--paper-soft))" />
      <circle cx="124" cy="62" r="4" fill="rgb(var(--paper-soft))" />
      <text
        x="75"
        y="17"
        textAnchor="middle"
        fontFamily="var(--font-display), sans-serif"
        fontWeight="800"
        fontSize="10"
        fill="rgb(var(--ink))"
      >
        {routeNumber}
      </text>
    </svg>
  );
}

/** Top-down angkot for the vertical route line. Points down. */
export function AngkotTop({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 80" className={className} role="img" aria-label="Angkot">
      <g stroke="rgb(var(--ink))" strokeWidth="3" strokeLinejoin="round">
        {/* wheels */}
        <rect x="1.5" y="12" width="6" height="14" rx="2" fill="rgb(var(--ink))" />
        <rect x="36.5" y="12" width="6" height="14" rx="2" fill="rgb(var(--ink))" />
        <rect x="1.5" y="54" width="6" height="14" rx="2" fill="rgb(var(--ink))" />
        <rect x="36.5" y="54" width="6" height="14" rx="2" fill="rgb(var(--ink))" />
        {/* body */}
        <rect x="5" y="3" width="34" height="74" rx="8" fill="rgb(var(--angkot))" />
        {/* windscreen at the front (bottom) */}
        <path d="M10 58 H34 L31 70 H13 Z" fill="rgb(var(--paper))" />
        {/* roof with route plate */}
        <rect x="11" y="16" width="22" height="36" rx="3" fill="rgb(var(--angkot))" />
        <rect x="14" y="22" width="16" height="8" rx="1.5" fill="rgb(var(--trayek))" />
      </g>
    </svg>
  );
}
