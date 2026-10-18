import { 
  GraduationCap, 
  MapPin, 
  Compass, 
  Sparkles, 
  Code2, 
  Briefcase, 
  Laptop, 
  Award, 
  Rocket, 
  Terminal, 
  Target, 
  Zap, 
  Heart, 
  ShieldCheck, 
  BookOpen, 
  Clock,
  type LucideIcon 
} from 'lucide-react';

export interface HighlightIconOption {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const HIGHLIGHT_ICONS: HighlightIconOption[] = [
  { id: 'GraduationCap', label: 'Edukasi / Gelar / Sekolah', icon: GraduationCap },
  { id: 'MapPin', label: 'Domisili / Lokasi', icon: MapPin },
  { id: 'Compass', label: 'Fokus Utama / Arah Visi', icon: Compass },
  { id: 'Sparkles', label: 'Gaya Kerja / Keunggulan', icon: Sparkles },
  { id: 'Code2', label: 'Kode / Software Engineering', icon: Code2 },
  { id: 'Briefcase', label: 'Karier / Pengalaman Kerja', icon: Briefcase },
  { id: 'Laptop', label: 'Teknologi / Modern Workspace', icon: Laptop },
  { id: 'Award', label: 'Prestasi / Sertifikasi', icon: Award },
  { id: 'Rocket', label: 'Ambisi / Proyek / Inovasi', icon: Rocket },
  { id: 'Terminal', label: 'CLI / Arsitektur Backend', icon: Terminal },
  { id: 'Target', label: 'Target / Spesialisasi', icon: Target },
  { id: 'Zap', label: 'Kecepatan / Performa Tinggi', icon: Zap },
  { id: 'Heart', label: 'Passion / Dedikasi Pengrajin', icon: Heart },
  { id: 'ShieldCheck', label: 'Keamanan / Kualitas Teruji', icon: ShieldCheck },
  { id: 'BookOpen', label: 'Pembelajaran / Riset', icon: BookOpen },
  { id: 'Clock', label: 'Dedikasi Waktu / Jam Terbang', icon: Clock },
];

const iconMap: Record<string, LucideIcon> = {
  GraduationCap,
  MapPin,
  Compass,
  Sparkles,
  Code2,
  Code: Code2,
  Briefcase,
  Laptop,
  Award,
  Rocket,
  Terminal,
  Target,
  Zap,
  Heart,
  ShieldCheck,
  BookOpen,
  Clock,
};

export function getHighlightIcon(name?: string, defaultFallback: LucideIcon = Sparkles): LucideIcon {
  if (!name) return defaultFallback;
  return iconMap[name] || defaultFallback;
}

export interface HighlightPreset {
  id: string;
  name: string;
  description: string;
  items: {
    highlight1Icon: string;
    highlight1LabelId: string;
    highlight1LabelEn: string;
    highlight1ValueId: string;
    highlight1ValueEn: string;

    highlight2Icon: string;
    highlight2LabelId: string;
    highlight2LabelEn: string;
    highlight2ValueId: string;
    highlight2ValueEn: string;

    highlight3Icon: string;
    highlight3LabelId: string;
    highlight3LabelEn: string;
    highlight3ValueId: string;
    highlight3ValueEn: string;

    highlight4Icon: string;
    highlight4LabelId: string;
    highlight4LabelEn: string;
    highlight4ValueId: string;
    highlight4ValueEn: string;
  };
}

export const HIGHLIGHT_PRESETS: HighlightPreset[] = [
  {
    id: 'wikrama-pplg',
    name: 'PPLG SMK Wikrama Bogor (Realita Saat Ini)',
    description: 'Profil autentik siswa Pengembangan Perangkat Lunak & Gim di SMK Wikrama Bogor.',
    items: {
      highlight1Icon: 'GraduationCap',
      highlight1LabelId: 'Edukasi',
      highlight1LabelEn: 'Education',
      highlight1ValueId: 'SMK Wikrama Bogor (PPLG)',
      highlight1ValueEn: 'Wikrama Vocational HS (SE)',

      highlight2Icon: 'MapPin',
      highlight2LabelId: 'Domisili',
      highlight2LabelEn: 'Location',
      highlight2ValueId: 'Bogor, Jawa Barat',
      highlight2ValueEn: 'Bogor, West Java, Indonesia',

      highlight3Icon: 'Compass',
      highlight3LabelId: 'Fokus Utama',
      highlight3LabelEn: 'Core Focus',
      highlight3ValueId: 'Modern Web & Full-Stack Systems',
      highlight3ValueEn: 'Modern Web & Full-Stack Systems',

      highlight4Icon: 'Sparkles',
      highlight4LabelId: 'Gaya Kerja',
      highlight4LabelEn: 'Approach',
      highlight4ValueId: 'Human-Crafted & Performa',
      highlight4ValueEn: 'Human-Crafted & High Performance',
    },
  },
  {
    id: 'sarjana-komputer',
    name: 'Sarjana Komputer (Legacy Default)',
    description: 'Profil lulusan sarjana ilmu komputer / informatika.',
    items: {
      highlight1Icon: 'GraduationCap',
      highlight1LabelId: 'Edukasi',
      highlight1LabelEn: 'Education',
      highlight1ValueId: 'Sarjana Komputer',
      highlight1ValueEn: 'B.S. in Computer Science',

      highlight2Icon: 'MapPin',
      highlight2LabelId: 'Domisili',
      highlight2LabelEn: 'Location',
      highlight2ValueId: 'Bogor, Jawa Barat',
      highlight2ValueEn: 'Bogor, West Java, Indonesia',

      highlight3Icon: 'Compass',
      highlight3LabelId: 'Fokus Utama',
      highlight3LabelEn: 'Core Focus',
      highlight3ValueId: 'Modern Web & Full-Stack Systems',
      highlight3ValueEn: 'Modern Web & Full-Stack Systems',

      highlight4Icon: 'Sparkles',
      highlight4LabelId: 'Gaya Kerja',
      highlight4LabelEn: 'Approach',
      highlight4ValueId: 'Human-Crafted & Performa',
      highlight4ValueEn: 'Human-Crafted & High Performance',
    },
  },
  {
    id: 'fullstack-dev',
    name: 'Full-Stack Software Engineer',
    description: 'Profil engineer modern berorientasi performa tinggi dan rekayasa web skala besar.',
    items: {
      highlight1Icon: 'Code2',
      highlight1LabelId: 'Keahlian Utama',
      highlight1LabelEn: 'Core Discipline',
      highlight1ValueId: 'Full-Stack Web Engineering',
      highlight1ValueEn: 'Full-Stack Web Engineering',

      highlight2Icon: 'MapPin',
      highlight2LabelId: 'Domisili',
      highlight2LabelEn: 'Location',
      highlight2ValueId: 'Bogor / Remote (WFA)',
      highlight2ValueEn: 'Bogor / Remote (WFA)',

      highlight3Icon: 'Rocket',
      highlight3LabelId: 'Stack Unggulan',
      highlight3LabelEn: 'Primary Stack',
      highlight3ValueId: 'Next.js, TypeScript & Cloud',
      highlight3ValueEn: 'Next.js, TypeScript & Cloud',

      highlight4Icon: 'Zap',
      highlight4LabelId: 'Standar Mutu',
      highlight4LabelEn: 'Quality Standard',
      highlight4ValueId: 'Lighthouse 100 & Zero CLS',
      highlight4ValueEn: 'Lighthouse 100 & Zero CLS',
    },
  },
];
