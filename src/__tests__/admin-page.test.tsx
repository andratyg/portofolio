import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ADMIN_SECTIONS, AdminMenu, type AdminSection } from '@/components/admin/AdminMenu';
import { FormPane, ListPane } from '@/components/admin/ListAndForm';

const page = readFileSync(resolve(__dirname, '../app/admin/page.tsx'), 'utf8');

describe('Admin menu', () => {
  it('has exactly the sections the page can show', () => {
    const shown = new Set([...page.matchAll(/<TabsContent value="(\w+)"/g)].map((match) => match[1]));
    expect([...shown].sort()).toEqual(ADMIN_SECTIONS.map((section) => section.value).sort());
  });

  it('says which section is open and whether it has unsaved input', () => {
    const menu = (unsaved: Partial<Record<AdminSection, boolean>>) =>
      renderToStaticMarkup(<AdminMenu active="projects" onSelect={() => {}} counts={{ projects: 10 }} unsaved={unsaved} />);
    expect(menu({})).toContain('Proyek');
    expect(menu({})).not.toContain('belum disimpan');
    expect(menu({ projects: true })).toContain('belum disimpan');
    // Another section with unsaved input is marked in the list, not on the button of this one.
    expect(menu({ blogs: true })).not.toContain('belum disimpan');
  });
});

describe('List and form on a narrow screen', () => {
  const panes = (open: boolean) => ({
    form: renderToStaticMarkup(<FormPane section="projects" title="Formulir proyek" open={open} onBack={() => {}}>form</FormPane>),
    list: renderToStaticMarkup(<ListPane formOpen={open} addLabel="Tambah proyek" onAdd={() => {}}>list</ListPane>),
  });
  const hidden = /class="[^"]*max-xl:hidden/;

  it('starts with the list, and shows one of the two at a time', () => {
    expect(panes(false).form).toMatch(hidden);
    expect(panes(false).list).not.toMatch(hidden);
    expect(panes(true).form).not.toMatch(hidden);
    expect(panes(true).list).toMatch(hidden);
  });

  it('has a way into the form and a way back', () => {
    expect(panes(false).list).toContain('Tambah proyek');
    expect(panes(true).form).toContain('Kembali ke daftar');
  });
});

describe('Admin page', () => {
  it('never hides a button until the mouse is over it: a phone has no mouse', () => {
    expect(page.match(/className="[^"]*opacity-0[^"]*group-hover:opacity-100[^"]*"/g) ?? []).toEqual([]);
  });

  it('writes no text of its own when the AI gives none', () => {
    const invented = ['Efisiensi Alur Kerja', 'adalah aplikasi web modern', 'Lembaga Sertifikasi'];
    expect(invented.filter((text) => page.includes(text))).toEqual([]);
  });
});
