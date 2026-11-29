import type { TechSkill } from '@/lib/types';

// Seed data for the admin "add default skills" button only. Never shown publicly:
// the levels are placeholders, not measured.
export const defaultTechStack: TechSkill[] = [
  { id: 'nextjs', name: 'Next.js', icon: 'nextjs', level: 90, color: 'from-white to-gray-400', category: 'Daily Driver' },
  { id: 'react', name: 'React', icon: 'react', level: 90, color: 'from-cyan-400 to-blue-500', category: 'Daily Driver' },
  { id: 'typescript', name: 'TypeScript', icon: 'typescript', level: 85, color: 'from-blue-400 to-blue-600', category: 'Daily Driver' },
  { id: 'tailwindcss', name: 'Tailwind CSS', icon: 'tailwind', level: 95, color: 'from-teal-400 to-cyan-500', category: 'Daily Driver' },
  { id: 'firebase', name: 'Firebase', icon: 'firebase', level: 85, color: 'from-amber-400 to-orange-500', category: 'Daily Driver' },
  { id: 'javascript', name: 'JavaScript', icon: 'javascript', level: 90, color: 'from-yellow-400 to-yellow-500', category: 'Working Knowledge' },
  { id: 'nodejs', name: 'Node.js', icon: 'nodejs', level: 80, color: 'from-green-400 to-emerald-600', category: 'Working Knowledge' },
  { id: 'htmlcss', name: 'HTML & CSS', icon: 'html', level: 95, color: 'from-orange-400 to-red-500', category: 'Working Knowledge' },
  { id: 'git', name: 'Git & GitHub', icon: 'git', level: 85, color: 'from-red-400 to-orange-500', category: 'Tools & Ecosystem' },
  { id: 'figma', name: 'Figma', icon: 'figma', level: 75, color: 'from-purple-400 to-pink-500', category: 'Tools & Ecosystem' },
  { id: 'vercel', name: 'Vercel', icon: 'vercel', level: 85, color: 'from-gray-300 to-gray-500', category: 'Tools & Ecosystem' },
  { id: 'framermotion', name: 'Framer Motion', icon: 'framermotion', level: 80, color: 'from-pink-400 to-purple-500', category: 'Tools & Ecosystem' },
];
