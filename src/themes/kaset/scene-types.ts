/**
 * Types and small helpers shared by the 3D scene and the interface around it.
 * Keep three.js out of this file: the interface loads first, the scene later.
 */

export type TimeMode = 'auto' | 'pagi' | 'siang' | 'sore' | 'malam';
export type ResolvedTime = 'pagi' | 'siang' | 'sore' | 'malam';
export type InspectableId = 'nametag' | 'notebook' | 'sketch' | 'mug';
export type HoverTargetId = InspectableId | 'laptop';
export type WorkspaceTab = 'portfolio' | 'journey' | 'certificates' | 'contact';
export type CameraMode = 'seated' | 'explore';

/** The four sections, under the same name on every sign, tab and menu. */
export const SECTIONS: readonly { id: WorkspaceTab; labelId: string; labelEn: string }[] = [
  { id: 'portfolio', labelId: 'Karya', labelEn: 'Work' },
  { id: 'journey', labelId: 'Riwayat', labelEn: 'Journey' },
  { id: 'certificates', labelId: 'Sertifikat', labelEn: 'Certificates' },
  { id: 'contact', labelId: 'Kontak', labelEn: 'Contact' },
];

/** Where the menu can take the visitor: the signs of the four sections, and the waterfall. */
export type PlaceId = WorkspaceTab | 'curug';
export const DESTINATIONS: readonly { id: PlaceId; labelId: string; labelEn: string }[] = [
  ...SECTIONS,
  { id: 'curug', labelId: 'Curug', labelEn: 'Waterfall' },
];

export type InteractTarget =
  | { kind: 'workspace'; tab: WorkspaceTab; labelId: string; labelEn: string }
  | { kind: 'seat'; labelId: string; labelEn: string }
  | { kind: 'flashlight'; labelId: string; labelEn: string };

export interface TerraceData {
  language: 'id' | 'en';
  ownerName: string;
  roleLine: string;
  schoolLine: string;
  email?: string;
  avatarUrl?: string;
  fallbackAvatarUrl?: string;
  projectCount: number;
  certCount: number;
  topTechs: string[];
  topProject?: { title: string; type: string; desc: string; techs: string[] };
  recentCert?: { title: string; issuer?: string; year?: string };
  experiences: Array<{ title: string; org?: string; year?: string }>;
}

/** 'failed' means this browser cannot draw the scene; everything else on the page still works. */
export type StageStatus = 'loading' | 'ready' | 'failed';

/** What the interface can ask the running scene to do. */
export interface StageApi {
  /** While exploring: stand the visitor in front of this sign, or before the waterfall. */
  goTo: (place: PlaceId) => void;
  /** Let the mouse turn the view without a button held. Only from inside a click. */
  takeMouse: () => void;
}

export function resolveTimeMode(mode: TimeMode): ResolvedTime {
  if (mode !== 'auto') return mode;
  const hour = new Date().getHours();
  if (hour >= 5 && hour <= 10) return 'pagi';
  if (hour >= 11 && hour <= 14) return 'siang';
  if (hour >= 15 && hour <= 18) return 'sore';
  return 'malam';
}
