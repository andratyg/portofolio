import { Theme } from '@/components/providers/ThemeContext';
import { Project, ProfileData, Experience, TechSkill, Certificate } from '@/lib/types';

/**
 * 8 Layout Families corresponding to the 8 themes:
 * - 'terminal': Dark Mode (Cyberpunk HUD, telemetry, monospaced tech)
 * - 'editorial': Light Mode (Swiss Minimalist, architectural typography, wide negative space)
 * - 'spatial': Liquid Glass (Apple VisionOS, frosted 3D glassmorphism, dynamic squircle)
 * - 'journal': Catppuccin (Warm Coffeehouse, open notebook, vintage polaroids, craft aesthetic)
 * - 'coastal': Sunset (Coastal Horizon, fluid organic waves, beach pebble cards)
 * - 'palace': Ramadan (Moorish Palace, arabesque star geometry, mihrab arch, regal gold)
 * - 'scroll': Imlek (Imperial Silk Scroll, vermillion red packet, gold calligraphy, tassels)
 * - 'cabin': Natal (Winter Pine Cabin, frosted glass, festive ribbon wrapping, warm hearth)
 */
export type LayoutFamily =
  | 'terminal'
  | 'editorial'
  | 'spatial'
  | 'journal'
  | 'coastal'
  | 'palace'
  | 'scroll'
  | 'cabin'
  | 'dossier'
  | 'bogor';

export interface ThemeLayoutCapabilities {
  layoutFamily: LayoutFamily;
  cardRadius: string;
  badgeRadius: string;
  buttonRadius: string;
  borderStyle: string;
  glassClass: string;
  elevationShadow: string;
  fontDisplay: string;
  fontMono: string;
  accentGlow: string;
  decorativePattern: string;
}

export interface ThemeHeroVariantProps {
  layoutFamily: LayoutFamily;
  currentTheme: Theme;
  profile: ProfileData;
  language: 'id' | 'en';
  localTime: string;
  displayText: string;
  cvUrl?: string;
  featuredProject?: Project | null;
  onCtaClick?: () => void;
}

export interface ThemeBentoVariantProps {
  layoutFamily: LayoutFamily;
  currentTheme: Theme;
  profile: ProfileData;
  language: 'id' | 'en';
  role: string;
  aboutText: string;
  profileImage: string;
  quickStats: Array<{
    id: string;
    icon: any;
    label: string;
    val: string;
    badge: string;
  }>;
}

export interface ThemeProjectCardProps {
  layoutFamily: LayoutFamily;
  currentTheme: Theme;
  project: Project;
  language: 'id' | 'en';
  priority?: boolean;
  index: number;
  onSelectProject?: (project: Project) => void;
}

export interface ThemeTimelineVariantProps {
  layoutFamily: LayoutFamily;
  currentTheme: Theme;
  experiences: Experience[];
  language: 'id' | 'en';
}

export interface ThemeTechStackVariantProps {
  layoutFamily: LayoutFamily;
  currentTheme: Theme;
  skills: TechSkill[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  categories: string[];
  language: 'id' | 'en';
  onHoverSkill?: () => void;
}

export interface ThemeCertificatesVariantProps {
  layoutFamily: LayoutFamily;
  currentTheme: Theme;
  certificates: Certificate[];
  language: 'id' | 'en';
  selectedCertificate: Certificate | null;
  onSelectCertificate: (cert: Certificate) => void;
}

export interface ThemeContactVariantProps {
  layoutFamily: LayoutFamily;
  currentTheme: Theme;
  profile: ProfileData;
  language: 'id' | 'en';
  isSubmitting: boolean;
  isSuccess: boolean;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}
