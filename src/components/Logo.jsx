import React from 'react';

/**
 * Lekhoni (লেখনী) logo mark: a pen nib that has just written a line, with a block cursor ahead of it
 * (pen = লেখনী, cursor = typing). Colours come from the theme tokens, so it flips with light/dark mode.
 * Static copies live in /public (logo.svg, logo-mark.svg, favicon.svg …) – regenerate with brand/build_logo.py.
 */
export default function Logo({ size = 36 }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Lekhoni">
      <rect x="6" y="6" width="56" height="56" rx="9" fill="var(--ac)" />
      <rect x="2" y="2" width="56" height="56" rx="9" fill="var(--fg)" />
      <g transform="translate(0 2.2) rotate(18 28 49)">
        <rect x="21" y="6.5" width="14" height="5.2" rx="1.6" fill="var(--bg)" />
        <path d="M28 49 L19 30.5 C16.6 25 18 16.8 23 14 L33 14 C38 16.8 39.4 25 37 30.5 Z" fill="var(--bg)" />
        <path d="M28 49 L28 32" stroke="var(--fg)" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <circle cx="28" cy="30" r="3" fill="var(--fg)" />
      </g>
      <path d="M8.5 51.6 H27" stroke="var(--bg)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <rect x="41" y="41" width="7" height="11.8" fill="var(--ac)" />
    </svg>
  );
}
