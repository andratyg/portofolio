"use client"

import React from 'react';
import {
  Award, BookOpen, Briefcase, ChevronDown, Edit, FileText, History, Link as LinkIcon, Mail,
  Settings, Sparkles, Star, Terminal, UserCircle,
} from 'lucide-react';
import { RadioItem } from '@radix-ui/react-dropdown-menu';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

const GROUPS = ['Isi situs', 'Profil', 'Dari pengunjung', 'Alat'] as const;

/** Every section of the dashboard, in the order of the tabs on a wide screen. */
export const ADMIN_SECTIONS = [
  { value: 'advisor', label: 'AI Advisor', group: 'Alat', icon: Sparkles },
  { value: 'profile', label: 'Identitas', group: 'Profil', icon: UserCircle },
  { value: 'resume', label: 'CV / Resume', group: 'Profil', icon: FileText },
  { value: 'content', label: 'Konten', group: 'Profil', icon: Edit },
  { value: 'projects', label: 'Proyek', group: 'Isi situs', icon: Briefcase },
  { value: 'certificates', label: 'Sertifikat', group: 'Isi situs', icon: Award },
  { value: 'journey', label: 'Journey', group: 'Isi situs', icon: History },
  { value: 'techstack', label: 'Tech Stack', group: 'Isi situs', icon: Terminal },
  { value: 'blogs', label: 'Blog', group: 'Isi situs', icon: BookOpen },
  { value: 'testimonials', label: 'Testimoni', group: 'Isi situs', icon: Star },
  { value: 'links', label: 'Short Link', group: 'Alat', icon: LinkIcon },
  { value: 'guestbook', label: 'Buku Tamu', group: 'Dari pengunjung', icon: BookOpen },
  { value: 'messages', label: 'Pesan', group: 'Dari pengunjung', icon: Mail },
  { value: 'system', label: 'Sistem', group: 'Alat', icon: Settings },
] as const satisfies readonly { group: (typeof GROUPS)[number]; [key: string]: unknown }[];

export type AdminSection = (typeof ADMIN_SECTIONS)[number]['value'];

export const sectionLabel = (value: AdminSection) => ADMIN_SECTIONS.find((section) => section.value === value)!.label;

interface SectionStates {
  counts: Partial<Record<AdminSection, number>>;
  unsaved: Partial<Record<AdminSection, boolean>>;
}

/**
 * Phone and tablet: one bar that names the open section and unfolds into every section at once.
 * Fourteen tabs take three sticky rows there and leave little room for the form underneath.
 */
export function AdminMenu({ active, onSelect, counts, unsaved, className }: SectionStates & {
  active: AdminSection;
  onSelect: (section: AdminSection) => void;
  className?: string;
}) {
  const { label, icon: Icon } = ADMIN_SECTIONS.find((section) => section.value === active)!;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          'flex min-h-12 w-full flex-wrap items-center gap-x-3 rounded-2xl border border-border bg-card px-4 py-2 text-left shadow-lg transition-colors hover:bg-secondary active:bg-secondary',
          className
        )}
      >
        <Icon aria-hidden className="h-5 w-5 shrink-0 text-primary" />
        <span className="grow text-sm font-bold leading-tight">
          {label} {counts[active] !== undefined && <span className="font-medium text-muted-foreground">({counts[active]})</span>}
          {unsaved[active] && <span className="block text-xs font-medium text-muted-foreground">belum disimpan</span>}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-primary">
          Menu <ChevronDown aria-hidden className="h-4 w-4" />
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        sideOffset={8}
        className="max-h-[var(--radix-dropdown-menu-content-available-height)] w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto rounded-2xl p-3"
      >
        <DropdownMenuRadioGroup value={active} onValueChange={(value) => onSelect(value as AdminSection)} className="space-y-3">
          {GROUPS.map((group) => (
            <DropdownMenuGroup key={group} aria-label={group}>
              <DropdownMenuLabel className="px-3 py-1 text-xs text-muted-foreground">{group}</DropdownMenuLabel>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {ADMIN_SECTIONS.filter((section) => section.group === group).map(({ value, label, icon: ItemIcon }) => (
                  <RadioItem
                    key={value}
                    value={value}
                    className="flex min-h-11 cursor-pointer select-none items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm font-semibold leading-tight outline-none data-[state=checked]:bg-primary data-[highlighted]:bg-secondary data-[state=checked]:data-[highlighted]:bg-primary/85 data-[state=checked]:text-primary-foreground"
                  >
                    <ItemIcon aria-hidden className="h-4 w-4 shrink-0" />
                    <span className="min-w-0 flex-1">
                      {label}
                      {unsaved[value] && <span className="block text-xs font-medium">belum disimpan</span>}
                    </span>
                    {counts[value] !== undefined && <span className="text-xs font-medium tabular-nums">{counts[value]}</span>}
                  </RadioItem>
                ))}
              </div>
            </DropdownMenuGroup>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Wide screens: every section as a tab. */
export function AdminTabs({ counts, unsaved, className }: SectionStates & { className?: string }) {
  return (
    <TabsList className={cn('h-auto w-full max-w-5xl flex-wrap justify-center gap-1 rounded-[2.5rem] border border-border bg-card p-2 shadow-2xl', className)}>
      {ADMIN_SECTIONS.map(({ value, label, icon: Icon }) => (
        <TabsTrigger
          key={value}
          value={value}
          className={cn(
            'relative gap-2 rounded-[1.8rem] px-5 py-4 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground',
            value === 'advisor' && 'border-2 border-primary/20 data-[state=active]:border-primary [&[data-state=inactive]>svg]:text-primary'
          )}
        >
          <Icon aria-hidden className="h-4 w-4" />
          {label}
          {unsaved[value] && (
            <span title="Belum disimpan" className="h-2 w-2 rounded-full bg-current">
              <span className="sr-only">belum disimpan</span>
            </span>
          )}
          {value === 'messages' && Boolean(counts.messages) && (
            <span className="absolute right-2 top-2 h-2 w-2 animate-pulse rounded-full bg-destructive" />
          )}
        </TabsTrigger>
      ))}
    </TabsList>
  );
}
