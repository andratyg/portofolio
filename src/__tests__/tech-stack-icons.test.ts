import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SkillIcon } from '@/components/common/SkillIcon';
import { TechIcon } from '@/components/common/TechIcon';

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
];

function expectBrandSvg(html: string, label: string) {
  expect(html, `${label} should render an <svg>`).toContain('<svg');
  expect(html, `${label} should hide decorative SVG from AT`).toContain('aria-hidden="true"');
  expect(html, `${label} should not fall back to Lucide icons`).not.toContain('lucide');
  expect(html, `${label} should not fall back to text monogram span`).not.toMatch(/<span[\s>]/);
  expect(html, `${label} should not include id/mask/linearGradient collisions`).not.toMatch(
    /\bid=|<mask|<linearGradient/,
  );
}

describe('SkillIcon and TechIcon', () => {
  it.each(PORTFOLIO_SKILLS)('renders canonical brand SVG for %s in both components', (skill) => {
    expectBrandSvg(renderToStaticMarkup(React.createElement(SkillIcon, { name: skill })), `SkillIcon(${skill})`);
    expectBrandSvg(renderToStaticMarkup(React.createElement(TechIcon, { name: skill })), `TechIcon(${skill})`);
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
