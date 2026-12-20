export interface Project {
  id: string;
  titleId: string;
  titleEn: string;
  shortDescriptionId: string;
  shortDescriptionEn: string;
  fullDescriptionId: string;
  fullDescriptionEn: string;
  problemId?: string;
  problemEn?: string;
  solutionId?: string;
  solutionEn?: string;
  resultId?: string;
  resultEn?: string;
  impactStats?: string;
  type: 'web' | 'ui' | 'backend';
  technologies: string[];
  imageUrl: string;
  demoUrl?: string;
  githubUrl?: string;
  featured?: boolean;
  showInResume?: boolean;
  updatedAt?: string;
}

export interface Experience {
  id: string;
  year: string;
  titleId: string;
  titleEn: string;
  company: string;
  descriptionId: string;
  descriptionEn: string;
  type?: string;
  imageUrl?: string;
  activitiesId?: string[];
  activitiesEn?: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  roleId: string;
  roleEn: string;
  contentId: string;
  contentEn: string;
  avatarUrl: string;
}

export interface Certificate {
  id: string;
  titleId: string;
  titleEn: string;
  shortDescriptionId: string;
  shortDescriptionEn: string;
  fullDescriptionId: string;
  fullDescriptionEn: string;
  year: string;
  issuer: string;
  validUntil: string;
  imageUrl: string;
  credentialUrl?: string;
  showInResume?: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
  claps?: number;
  senderTheme?: string;
  isApproved?: boolean;
}

export interface PortfolioStats {
  completedProjects: string;
  yearsExperience: string;
  techMastered: string;
  clientSatisfaction: string;
}

export interface ProfileData {
  name: string;
  roleId: string;
  roleEn: string;
  aboutMeId: string;
  aboutMeEn: string;
  profilePictureUrl: string;
  heroTitleId: string;
  heroTitleEn: string;
  heroSubtitleId: string;
  heroSubtitleEn: string;
  email?: string;
  whatsapp?: string;
  linkedin?: string;
  instagram?: string;
  github?: string;
  tiktok?: string;
  cvUrl?: string;
  cvFileName?: string;
  greetingEmoji?: string;
  /** Favourite song: a Spotify track link (or id), its title and its artist. */
  songUrl?: string;
  songTitle?: string;
  songArtist?: string;
  greetingHeadlineId?: string;
  greetingHeadlineEn?: string;
  greetingPrefixId?: string;
  greetingPrefixEn?: string;
  aboutHeadingId?: string;
  aboutHeadingEn?: string;
  typewriterRolesId?: string[];
  typewriterRolesEn?: string[];
  cvUpdatedAt?: string;
  cvStoragePath?: string;
  highlight1Icon?: string;
  highlight1LabelId?: string;
  highlight1LabelEn?: string;
  highlight1ValueId?: string;
  highlight1ValueEn?: string;
  highlight2Icon?: string;
  highlight2LabelId?: string;
  highlight2LabelEn?: string;
  highlight2ValueId?: string;
  highlight2ValueEn?: string;
  highlight3Icon?: string;
  highlight3LabelId?: string;
  highlight3LabelEn?: string;
  highlight3ValueId?: string;
  highlight3ValueEn?: string;
  highlight4Icon?: string;
  highlight4LabelId?: string;
  highlight4LabelEn?: string;
  highlight4ValueId?: string;
  highlight4ValueEn?: string;
  defaultTheme?: Theme;
  themeUpdatedAt?: string;
  portfolioTitleId?: string;
  portfolioTitleEn?: string;
  portfolioSubtitleId?: string;
  portfolioSubtitleEn?: string;
  certificatesTitleId?: string;
  certificatesTitleEn?: string;
  certificatesSubtitleId?: string;
  certificatesSubtitleEn?: string;
  techStackTitleId?: string;
  techStackTitleEn?: string;
  techStackSubtitleId?: string;
  techStackSubtitleEn?: string;
  timelineTitleId?: string;
  timelineTitleEn?: string;
  timelineSubtitleId?: string;
  timelineSubtitleEn?: string;
  testimonialsTitleId?: string;
  testimonialsTitleEn?: string;
  testimonialsSubtitleId?: string;
  testimonialsSubtitleEn?: string;
  contactTitleId?: string;
  contactTitleEn?: string;
  contactSubtitleId?: string;
  contactSubtitleEn?: string;
  resumeSummaryId?: string;
  resumeSummaryEn?: string;
  resumeLocationId?: string;
  resumeLocationEn?: string;
  resumePhone?: string;
  resumeEmail?: string;
  resumeTitleId?: string;
  resumeTitleEn?: string;
}

export type Theme = 'light' | 'dark' | 'catppuccin' | 'sunset' | 'liquid' | 'ramadan' | 'imlek' | 'natal' | 'dossier' | 'bogor';

export const ADMIN_THEMES_CATALOG: {
  id: Theme;
  name: string;
  nameEn: string;
  archetype: string;
  emoji: string;
  desc: string;
  colors: { bg: string; primary: string; accent: string };
}[] = [
  {
    id: 'light',
    name: 'Terang (Light)',
    nameEn: 'Light Mode',
    archetype: 'Arsitektur Minimalis & Kontras Jernih',
    emoji: '',
    desc: 'Bersih, kontras jernih, tipografi rapi & showcase karya berbingkai',
    colors: { bg: '#f8fafc', primary: '#0284c7', accent: '#38bdf8' }
  },
  {
    id: 'dark',
    name: 'Gelap (Dark)',
    nameEn: 'Dark Mode',
    archetype: 'Slate Gelap Modern & Elegan',
    emoji: '',
    desc: 'Palet gelap pekat, aksen biru lembut & sangat nyaman di mata',
    colors: { bg: '#0b0f19', primary: '#3b82f6', accent: '#60a5fa' }
  },
  {
    id: 'catppuccin',
    name: 'Tema Kopi (Mocha)',
    nameEn: 'Coffee Theme (Mocha)',
    archetype: 'Kedai Kopi & Jurnal Analog',
    emoji: '',
    desc: 'Nuansa hangat kopi espresso, kertas perkamen & estetika jurnal tangan',
    colors: { bg: '#fdf8f0', primary: '#b34d0e', accent: '#cd611e' }
  },
  {
    id: 'sunset',
    name: 'Tema Senja (Sunset)',
    nameEn: 'Sunset Theme',
    archetype: 'Senja Pantai & Ombak Pasifik',
    emoji: '',
    desc: 'Langit biru cerah, koral senja keemasan & deburan ombak pesisir',
    colors: { bg: '#4ca8e8', primary: '#F77F00', accent: '#FDC830' }
  },
  {
    id: 'liquid',
    name: 'Kaca Transparan (Glass)',
    nameEn: 'Liquid Glass',
    archetype: 'Apple VisionOS Frosted Glass',
    emoji: '',
    desc: 'Kaca kristal frosted transparan, efek blur halus & kedalaman 3D',
    colors: { bg: '#f6f8fc', primary: '#007AFF', accent: '#5856D6' }
  },
  {
    id: 'dossier',
    name: 'Berkas Kasus (Dossier)',
    nameEn: 'Case File (Dossier)',
    archetype: 'Map Berkas Arsip Rahasia',
    emoji: '',
    desc: 'Map karton manila arsip, stempel taktis rahasia & lampiran berkas',
    colors: { bg: '#e6dac1', primary: '#78350f', accent: '#b91c1c' }
  },
  {
    id: 'ramadan',
    name: 'Nuansa Ramadan',
    nameEn: 'Ramadan Nights',
    archetype: 'Istana Moor & Kubah Mihrab',
    emoji: '',
    desc: 'Zamrud agung, bintang berputar & lengkung kubah mihrab emas',
    colors: { bg: '#064e3b', primary: '#eab308', accent: '#fde047' }
  },
  {
    id: 'imlek',
    name: 'Nuansa Imlek',
    nameEn: 'Lunar New Year',
    archetype: 'Gulungan Sutra Kekaisaran',
    emoji: '',
    desc: 'Merah oriental oriental, amplop timbul, aksen emas keberuntungan & sutra',
    colors: { bg: '#7f1d1d', primary: '#eab308', accent: '#facc15' }
  },
  {
    id: 'natal',
    name: 'Musim Dingin (Winter)',
    nameEn: 'Winter & Holiday',
    archetype: 'Pondok Cemara & Perapian Salju',
    emoji: '',
    desc: 'Pondok kayu hangat, perapian musim dingin & kaca jendela bersalju',
    colors: { bg: '#0c2340', primary: '#dc2626', accent: '#e2e8f0' }
  },
  {
    id: 'bogor',
    name: 'Nuansa Kota Hujan (Bogor)',
    nameEn: 'Bogor Rain Sanctuary',
    archetype: 'Nocturnal Rainforest & Tirai Sinematik',
    emoji: '🌧️',
    desc: 'Atmosfer malam hutan hujan Bogor, kabut Gunung Salak & efek tirai panorama interaktif',
    colors: { bg: '#060907', primary: '#34d399', accent: '#f2f6f3' }
  },
];

export interface AdminUser {
  id: string;
  email: string;
  role: 'super' | 'editor';
}

export interface TechSkill {
  id: string;
  name: string;
  icon: string;
  level: number;
  color: string;
  category: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  titleId: string;
  titleEn: string;
  summaryId: string;
  summaryEn: string;
  contentId: string;
  contentEn: string;
  coverImage?: string;
  tags: string[];
  category?: string;
  author?: string;
  publishedAt?: string;
  readingTime?: string;
  featured?: boolean;
  updatedAt?: string;
}

export interface ShortLink {
  id: string;
  slug: string;
  originalUrl: string;
  title?: string;
  description?: string;
  isActive: boolean;
  clickCount: number;
  createdAt?: string;
  updatedAt?: string;
  safetyStatus?: 'clean' | 'unsafe' | 'unverified';
}

export interface ShortLinkClick {
  id?: string;
  timestamp: string;
  deviceType: 'mobile' | 'tablet' | 'desktop' | 'bot' | 'unknown';
  browser: string;
  os: string;
  country: string;
  city: string;
  referer: string;
  userAgent: string;
  isBot: boolean;
}

// Empty on purpose: a stat only appears after the owner enters a real number in /admin.
export const DEFAULT_STATS: PortfolioStats = {
  completedProjects: '',
  yearsExperience: '',
  techMastered: '',
  clientSatisfaction: ''
};

export const DEFAULT_PROFILE: ProfileData = {
  name: 'Nara Andra Tyaga',
  roleId: 'Siswa PPLG & Web Developer',
  roleEn: 'PPLG Student & Web Developer',
  aboutMeId: 'Saya siswa jurusan Pengembangan Perangkat Lunak & Gim di SMK Wikrama Bogor dengan fokus membangun aplikasi web modern dan interaktif.',
  aboutMeEn: 'I am a Software Engineering student at SMK Wikrama Bogor focused on building modern and interactive web applications.',
  profilePictureUrl: '/nara-andra-tyaga.jpg',
  heroTitleId: 'Membangun Web Masa Depan',
  heroTitleEn: 'Building The Future Web',
  heroSubtitleId: 'Saya senang mengeksplorasi teknologi web modern, mendesain UI/UX yang intuitif, dan membangun sistem yang handal menggunakan Next.js dan Firebase.',
  heroSubtitleEn: 'I enjoy exploring modern web technologies, designing intuitive UI/UX, and building reliable systems using Next.js and Firebase.',
  email: 'naraandratyaga@smkwikrama.sch.id',
  whatsapp: '6289660741310',
  linkedin: 'https://www.linkedin.com/in/nara-andra-tyaga-657488382',
  instagram: 'https://www.instagram.com/andra_tyg',
  github: 'https://github.com/andratyg',
  tiktok: 'https://www.tiktok.com/@andra.tyg',
  cvUrl: '',
  cvFileName: '',
  greetingEmoji: '',
  songUrl: 'https://open.spotify.com/track/41jLKrK1nJisuz8JJ2t09Y',
  songTitle: 'Sekian, Terima Kasih',
  songArtist: 'Lealona, The Jeblogs',
  greetingHeadlineId: 'Halo! Saya Nara Andra Tyaga',
  greetingHeadlineEn: "Hello! I'm Nara Andra Tyaga",
  greetingPrefixId: 'Halo! Saya',
  greetingPrefixEn: "Hello! I'm",
  aboutHeadingId: 'Mengenal Lebih Dekat',
  aboutHeadingEn: 'Behind The Code',
  typewriterRolesId: ['Web Developer', 'Siswa PPLG'],
  typewriterRolesEn: ['Web Developer', 'PPLG Student'],
  cvUpdatedAt: '',
  cvStoragePath: '',
  highlight1Icon: 'GraduationCap',
  highlight1LabelId: 'Edukasi',
  highlight1LabelEn: 'Education',
  highlight1ValueId: 'PPLG, SMK Wikrama Bogor',
  highlight1ValueEn: 'Software Engineering (PPLG), SMK Wikrama Bogor',
  highlight2Icon: 'MapPin',
  highlight2LabelId: 'Domisili',
  highlight2LabelEn: 'Location',
  highlight2ValueId: 'Bogor, Jawa Barat',
  highlight2ValueEn: 'Bogor, West Java',
  highlight3Icon: 'Compass',
  highlight3LabelId: 'Fokus Utama',
  highlight3LabelEn: 'Core Focus',
  highlight3ValueId: 'Aplikasi web',
  highlight3ValueEn: 'Web applications',
  highlight4Icon: 'Code2',
  highlight4LabelId: 'Stack Utama',
  highlight4LabelEn: 'Main Stack',
  highlight4ValueId: 'Next.js, TypeScript, Firebase',
  highlight4ValueEn: 'Next.js, TypeScript, Firebase',
  defaultTheme: 'light',
  themeUpdatedAt: '',
  portfolioTitleId: 'Portofolio Pilihan',
  portfolioTitleEn: 'Featured Portfolio',
  portfolioSubtitleId: 'Koleksi proyek pilihan yang menunjukkan kemampuan arsitektur kode dan estetika desain.',
  portfolioSubtitleEn: 'Curated collection of projects demonstrating code architecture and design aesthetics.',
  certificatesTitleId: 'Sertifikasi & Kredensial',
  certificatesTitleEn: 'Certificates & Credentials',
  certificatesSubtitleId: 'Validasi kompetensi teknis dari berbagai platform dan institusi terpercaya.',
  certificatesSubtitleEn: 'Technical competency validations from reputable platforms and institutions.',
  techStackTitleId: 'Teknologi yang Saya Gunakan',
  techStackTitleEn: 'Technologies & Ecosystem',
  techStackSubtitleId: 'Dikelompokkan berdasarkan pengalaman praktik dan penggunaan dalam proyek, berfokus pada ekosistem web modern dan performa tinggi.',
  techStackSubtitleEn: 'Organized by practical experience and production usage, focusing on modern web ecosystem and top-tier performance.',
  timelineTitleId: 'Perjalanan & Riwayat',
  timelineTitleEn: 'Experience & Milestones',
  timelineSubtitleId: 'Jejak langkah eksplorasi teknologi, peran profesional, dan proyek kunci yang telah diselesaikan.',
  timelineSubtitleEn: 'Milestones of technology exploration, professional roles, and key delivered projects.',
  testimonialsTitleId: 'Apa Kata Mereka',
  testimonialsTitleEn: 'Testimonials & Reviews',
  testimonialsSubtitleId: 'Apresiasi dan umpan balik langsung dari rekan kolaborator, mentor, dan klien.',
  testimonialsSubtitleEn: 'Direct appreciation and feedback from collaborators, mentors, and clients.',
  contactTitleId: 'Mari Terhubung',
  contactTitleEn: 'Get In Touch',
  contactSubtitleId: 'Punya ide proyek, tawaran magang, atau ingin berdiskusi seputar web development? Kirimkan pesan Anda.',
  contactSubtitleEn: 'Have a project idea, internship opportunity, or want to discuss web development? Drop your message.',
};


// "Portfolio Owner" is the seed value an empty profile document starts with.
// Treat it as missing so the public pages never show it in place of the real name.
const PLACEHOLDER_OWNER_NAMES = new Set(['portfolio owner']);

export function resolveOwnerName(name: unknown): string {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (!trimmed || PLACEHOLDER_OWNER_NAMES.has(trimmed.toLowerCase())) {
    return DEFAULT_PROFILE.name;
  }
  return trimmed;
}
