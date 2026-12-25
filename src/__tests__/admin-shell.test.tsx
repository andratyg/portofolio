import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const shell = vi.hoisted(() => ({ path: '/', loads: [] as Promise<void>[] }));

vi.mock('next/navigation', () => ({ usePathname: () => shell.path }));
vi.mock('next/dynamic', () => ({
  default: (load: () => Promise<{ default: React.ComponentType }>) => {
    const part = { Loaded: (() => null) as React.ComponentType };
    shell.loads.push(load().then((module) => { part.Loaded = module.default; }));
    return () => <part.Loaded />;
  },
}));
vi.mock('@/components/features/CommandPalette', () => ({ CommandPalette: () => <p>search</p> }));
vi.mock('@/components/features/DeveloperTerminal', () => ({ DeveloperTerminal: () => null }));
vi.mock('@/components/features/AchievementModal', () => ({ AchievementModal: () => null }));
vi.mock('@/components/features/DynamicIslandNotification', () => ({ DynamicIslandNotification: () => null }));
vi.mock('@/components/layout/ScrollProgressButton', () => ({ ScrollProgressButton: () => null }));
vi.mock('@/components/site/zoom-link', () => ({ ZoomOverlay: () => null }));
vi.mock('@/components/utils/WebVitalsReporter', () => ({ WebVitalsReporter: () => null }));
vi.mock('@/components/utils/ServiceWorkerRegistrar', () => ({ ServiceWorkerRegistrar: () => null }));

import { ClientShell } from '@/components/providers/ClientShell';

describe('Search with Ctrl+K', () => {
  beforeAll(async () => { await Promise.all(shell.loads); });
  const at = (path: string) => {
    shell.path = path;
    return renderToStaticMarkup(<ClientShell />);
  };

  it('is there for visitors', () => {
    expect(at('/')).toContain('search');
    expect(at('/projects')).toContain('search');
  });

  it('is not in the admin: it goes to another page without asking about typed text', () => {
    expect(at('/admin')).not.toContain('search');
  });
});
