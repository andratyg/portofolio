import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SkillIcon } from '@/components/common/SkillIcon';
import { TechIcon } from '@/components/common/TechIcon';
import { BRAND_TECH_KEYS } from '@/components/common/tech-brand-svgs';

const PORTFOLIO_SKILLS = [
  'Github',
  'Vercel',
  'PHP',
  'JavaScript',
  'Next.js',
  'React',
  'TypeScript',
  'Tailwind CSS',
  'HTML5',
  'CSS3',
  'Vite',
  'Laravel',
  'Firebase',
  'MySQL',
  'Git',
  'C#',
  'PostgreSQL',
  'Supabase',
  'Node.js',
  'Bootstrap',
  'Capacitor',
  '.NET Framework',
  'Rust',
  'PowerShell',
  'Postman',
  'Recharts',
];

function expectBrandSvg(html: string, label: string) {
  expect(html, `${label} should render an <svg>`).toContain('<svg');
  expect(html, `${label} should hide decorative SVG from AT`).toContain('aria-hidden="true"');
  expect(html, `${label} should not fall back to Lucide icons`).not.toContain('lucide');
  expect(html, `${label} should not fall back to text monogram span`).not.toMatch(/<span[\s>]/);
}

describe('SkillIcon and TechIcon', () => {
  it('supports all 33 canonical tech brand keys', () => {
    expect(BRAND_TECH_KEYS).toHaveLength(33);
  });

  it.each(BRAND_TECH_KEYS)('renders official brand SVG for %s in both components', (brandKey) => {
    expectBrandSvg(
      renderToStaticMarkup(React.createElement(SkillIcon, { name: brandKey })),
      `SkillIcon(${brandKey})`,
    );
    expectBrandSvg(
      renderToStaticMarkup(React.createElement(TechIcon, { name: brandKey })),
      `TechIcon(${brandKey})`,
    );
  });

  it.each(PORTFOLIO_SKILLS)('renders official brand SVG for portfolio skill %s in both components', (skill) => {
    expectBrandSvg(renderToStaticMarkup(React.createElement(SkillIcon, { name: skill })), `SkillIcon(${skill})`);
    expectBrandSvg(renderToStaticMarkup(React.createElement(TechIcon, { name: skill })), `TechIcon(${skill})`);
  });

  it('renders the full Node.js hexagon + JS mark instead of a plain hexagon', () => {
    const html = renderToStaticMarkup(React.createElement(SkillIcon, { name: 'Node.js' }));
    expect(html).toContain('#5FA04E');
    expect(html).toContain('viewBox="0 0 24 24"');
  });

  it('produces distinct useId() gradient IDs for multi-instance gradient icons', () => {
    for (const name of ['Vite', 'Supabase', 'PowerShell']) {
      const html = renderToStaticMarkup(
        React.createElement(
          'div',
          null,
          React.createElement(SkillIcon, { name }),
          React.createElement(SkillIcon, { name }),
        ),
      );
      const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
      expect(ids.length, name).toBeGreaterThanOrEqual(4);
      expect(new Set(ids).size, name).toBe(ids.length);
    }
  });

  it('resolves icon keys when name is non-empty or generic', () => {
    expectBrandSvg(
      renderToStaticMarkup(React.createElement(SkillIcon, { name: 'UI Library', icon: 'react' })),
      'SkillIcon(icon=react)',
    );
    expectBrandSvg(
      renderToStaticMarkup(React.createElement(SkillIcon, { name: 'Systems', icon: 'C#' })),
      'SkillIcon(icon=C#)',
    );
    expectBrandSvg(
      renderToStaticMarkup(React.createElement(SkillIcon, { name: 'Runtime', icon: '.NET' })),
      'SkillIcon(icon=.NET)',
    );
  });

  it('resolves compound names and known URL hints', () => {
    expectBrandSvg(
      renderToStaticMarkup(React.createElement(SkillIcon, { name: 'Next.js 15 & React 19' })),
      'SkillIcon(compound Next.js)',
    );
    expectBrandSvg(
      renderToStaticMarkup(React.createElement(SkillIcon, { name: 'Custom', icon: 'https://cdn.example.com/c%23.svg' })),
      'SkillIcon(url c%23)',
    );
  });
});
