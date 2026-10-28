"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { m as motion, AnimatePresence } from 'framer-motion';
import {
  Terminal as TerminalIcon,
  X,
  Minus,
  Square,
  CornerDownLeft,
  Sparkles,
  ExternalLink,
  Tv,
  Briefcase,
  Award,
  BookOpen,
  Calendar,
  Cpu,
  Activity,
  Wifi,
  Share2,
  Folder,
  FileText,
  Volume2,
  VolumeX,
  Palette,
  Search,
  Check,
  Flame,
  Coffee as CoffeeIcon,
  HelpCircle,
  Trophy,
} from 'lucide-react';
import { useTheme, themes, THEME_CONFIGS, Theme } from '@/components/providers/ThemeContext';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { useAchievements, BADGE_DEFINITIONS } from '@/components/providers/AchievementContext';
import { notifyDynamicIsland } from '@/components/features/DynamicIslandNotification';
import { cn } from '@/lib/utils';

interface OutputLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'success' | 'info';
  text?: string;
  component?: React.ReactNode;
}

type TerminalColor = 'matrix' | 'cyberpunk' | 'dracula' | 'amber' | 'nord' | 'solarized';
type TerminalFontSize = 'sm' | 'md' | 'lg';

interface TerminalThemeStyle {
  name: string;
  textColor: string;
  promptUser: string;
  promptSymbol: string;
  borderColor: string;
  bgRgba: string;
  accentBadge: string;
}

const TERMINAL_THEMES: Record<TerminalColor, TerminalThemeStyle> = {
  matrix: {
    name: 'Matrix Neon (Green)',
    textColor: 'text-emerald-400',
    promptUser: 'text-emerald-300',
    promptSymbol: 'text-emerald-400',
    borderColor: 'border-emerald-500/30',
    bgRgba: '#0a1014',
    accentBadge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  },
  cyberpunk: {
    name: 'Cyberpunk Neon (Cyan/Yellow)',
    textColor: 'text-cyan-300',
    promptUser: 'text-yellow-300',
    promptSymbol: 'text-cyan-400',
    borderColor: 'border-cyan-500/30',
    bgRgba: '#0a0d1a',
    accentBadge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  },
  dracula: {
    name: 'Dracula Purple',
    textColor: 'text-purple-300',
    promptUser: 'text-pink-400',
    promptSymbol: 'text-purple-400',
    borderColor: 'border-purple-500/30',
    bgRgba: '#140e22',
    accentBadge: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  },
  amber: {
    name: 'Vintage CRT Amber',
    textColor: 'text-amber-400',
    promptUser: 'text-amber-300',
    promptSymbol: 'text-amber-500',
    borderColor: 'border-amber-500/30',
    bgRgba: '#140e02',
    accentBadge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  },
  nord: {
    name: 'Nord Frost Arctic',
    textColor: 'text-sky-300',
    promptUser: 'text-teal-300',
    promptSymbol: 'text-sky-400',
    borderColor: 'border-sky-500/30',
    bgRgba: '#0b1320',
    accentBadge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  },
  solarized: {
    name: 'Solarized Dark',
    textColor: 'text-[#93a1a1]',
    promptUser: 'text-[#b58900]',
    promptSymbol: 'text-[#268bd2]',
    borderColor: 'border-[#2aa198]/30',
    bgRgba: '#00212b',
    accentBadge: 'bg-[#2aa198]/20 text-[#2aa198] border-[#2aa198]/30',
  },
};

const ASCII_BANNER = `
 ███╗   ██╗ █████╗ ██████╗  █████╗ 
 ████╗  ██║██╔══██╗██╔══██╗██╔══██╗
 ██╔██╗ ██║███████║██████╔╝███████║
 ██║╚██╗██║██╔══██║██╔══██╗██╔══██║
 ██║ ╚████║██║  ██║██║  ██║██║  ██║
`;

const COMMAND_LIST = [
  // Navigasi & Berkas
  { cmd: 'ls', desc: 'Daftar berkas & folder dalam direktori saat ini (-la)', cat: 'file' },
  { cmd: 'pwd', desc: 'Tampilkan path direktori aktif saat ini', cat: 'file' },
  { cmd: 'cd', desc: 'Pindah direktori (cd projects | cd blog | cd ~ | cd ..)', cat: 'file' },
  { cmd: 'cat', desc: 'Baca isi berkas virtual (cat about.md | skills.json | ...)', cat: 'file' },
  { cmd: 'touch', desc: 'Buat berkas virtual baru dalam sesi terminal ini', cat: 'file' },
  { cmd: 'mkdir', desc: 'Buat folder virtual baru dalam sesi terminal ini', cat: 'file' },
  
  // Profil & Portofolio
  { cmd: 'help', desc: 'Tampilkan panduan dan daftar lengkap perintah', cat: 'portfolio' },
  { cmd: 'whoami', desc: 'Informasi biodata & profil Nara Andra Tyaga', cat: 'portfolio' },
  { cmd: 'skills', desc: 'Katalog keahlian teknis (Frontend, Backend, Database, Tools)', cat: 'portfolio' },
  { cmd: 'projects', desc: 'Lihat repositori proyek & tautan live demo', cat: 'portfolio' },
  { cmd: 'experience', desc: 'Garis waktu riwayat pendidikan & pengalaman', cat: 'portfolio' },
  { cmd: 'certificates', desc: 'Daftar sertifikat kompetensi & lisensi resmi', cat: 'portfolio' },
  { cmd: 'blog', desc: 'Publikasi artikel & catatan teknis terbaru', cat: 'portfolio' },
  { cmd: 'stats', desc: 'Ringkasan metrik & statistik portofolio langsung', cat: 'portfolio' },
  { cmd: 'contact', desc: 'Saluran komunikasi (WhatsApp, GitHub, LinkedIn, Email)', cat: 'portfolio' },
  { cmd: 'guestbook', desc: 'Buku tamu digital: baca pesan & tinggalkan jejak kunjungan', cat: 'portfolio' },
  { cmd: 'resume', desc: 'Tampilkan format CV & Resume interaktif ramah ATS', cat: 'portfolio' },
  { cmd: 'cv', desc: 'Unduh / Buka dokumen CV & Resume resmi Nara', cat: 'portfolio' },
  { cmd: 'search', desc: 'Cari konten portofolio berdasarkan kata kunci (search <query>)', cat: 'portfolio' },
  { cmd: 'share', desc: 'Salin tautan resmi portofolio ke clipboard', cat: 'portfolio' },
  { cmd: 'repo', desc: 'Buka repositori source code portofolio di GitHub', cat: 'portfolio' },

  // Diagnostik & Sistem
  { cmd: 'neofetch', desc: 'Spesifikasi sistem portofolio & identitas dev', cat: 'sys' },
  { cmd: 'top', desc: 'Monitor task manager proses & konsumsi CPU/RAM real-time', cat: 'sys' },
  { cmd: 'ping', desc: 'Simulasi uji latensi jaringan ICMP ke server (ping <host>)', cat: 'sys' },
  { cmd: 'curl', desc: 'Simulasi HTTP request fetch API (curl /api/profile)', cat: 'sys' },
  { cmd: 'speedtest', desc: 'Uji benchmark kecepatan muat jaringan & bundle', cat: 'sys' },
  { cmd: 'env', desc: 'Tampilkan variabel lingkungan runtime (Environment Variables)', cat: 'sys' },
  { cmd: 'uptime', desc: 'Waktu durasi sesi dan rata-rata beban sistem', cat: 'sys' },
  { cmd: 'uname', desc: 'Informasi arsitektur kernel & platform OS', cat: 'sys' },
  { cmd: 'date', desc: 'Waktu & tanggal lokal real-time (WIB)', cat: 'sys' },
  { cmd: 'cal', desc: 'Tampilkan kalender bulanan terminal ASCII', cat: 'sys' },
  { cmd: 'weather', desc: 'Informasi perkiraan cuaca Bogor (Kota Hujan)', cat: 'sys' },

  // Git & Build Simulation
  { cmd: 'git status', desc: 'Cek status cabang git & working tree', cat: 'git' },
  { cmd: 'git log', desc: 'Lihat riwayat commit git terbaru', cat: 'git' },
  { cmd: 'git branch', desc: 'Daftar branch git dalam repositori', cat: 'git' },
  { cmd: 'git diff', desc: 'Tampilkan cuplikan perbandingan kode git', cat: 'git' },
  { cmd: 'npm test', desc: 'Jalankan unit test suite Vitest (20/20 lolos)', cat: 'git' },
  { cmd: 'npm build', desc: 'Simulasi kompilasi Next.js 15 App Router production', cat: 'git' },

  // Game & Hiburan
  { cmd: 'guess', desc: 'Mini-game interaktif: Tebak angka rahasia 1 s/d 100!', cat: 'fun' },
  { cmd: 'quiz', desc: 'Kuis Web Dev: Jawab 3 pertanyaan seputar web development!', cat: 'fun' },
  { cmd: 'cowsay', desc: 'Sapi ASCII yang mengucapkan pesan Anda (cowsay <teks>)', cat: 'fun' },
  { cmd: 'sl', desc: 'Kereta uap uap ASCII legendaris saat typo perintah ls', cat: 'fun' },
  { cmd: 'coffee', desc: 'Secangkir kopi espresso hangat beraroma untuk menemani ngoding', cat: 'fun' },
  { cmd: 'joke', desc: 'Lelucon santai seputar dunia programming & IT', cat: 'fun' },
  { cmd: 'fortune', desc: 'Kutipan inspiratif bijak dari para legenda teknologi', cat: 'fun' },
  { cmd: 'confetti', desc: 'Pesta kembang api partikel konfeti di layar terminal', cat: 'fun' },
  { cmd: 'matrix', desc: 'Efek hujan kode hijau The Matrix Digital Rain (7s)', cat: 'fun' },
  { cmd: 'calc', desc: 'Kalkulator ekspresi matematika cepat (calc 1024 * 768 / 60)', cat: 'fun' },
  { cmd: 'sudo hire', desc: 'Inisiasi tawaran kerja sama & direct access ke WhatsApp', cat: 'fun' },
  { cmd: 'achievements', desc: 'Lihat status galeri lencana & easter egg yang terkumpul', cat: 'fun' },
  { cmd: 'badges', desc: 'Alias untuk perintah achievements', cat: 'fun' },

  // Kustomisasi Terminal
  { cmd: 'theme', desc: 'Ganti tema portofolio utama [dark|light|liquid|sunset|...]', cat: 'config' },
  { cmd: 'color', desc: 'Ganti warna terminal [matrix|cyberpunk|dracula|amber|nord|solarized]', cat: 'config' },
  { cmd: 'font', desc: 'Atur ukuran teks terminal [sm|md|lg]', cat: 'config' },
  { cmd: 'scanlines', desc: 'Toggle filter garis retro CRT Scanlines', cat: 'config' },
  { cmd: 'sound', desc: 'Nyalakan / matikan sound effects [on|off]', cat: 'config' },
  { cmd: 'history', desc: 'Lihat daftar perintah yang pernah diketik dalam sesi ini', cat: 'config' },
  { cmd: 'clear', desc: 'Bersihkan seluruh riwayat teks layar terminal', cat: 'config' },
  { cmd: 'exit', desc: 'Tutup jendela terminal interaktif', cat: 'config' },
];

const PROGRAMMER_JOKES = [
  "Kenapa programmer selalu pakai mode gelap? Karena cahaya terang mengundang bugs!",
  "Ada 10 jenis orang di dunia: mereka yang paham biner, dan mereka yang tidak.",
  "Seorang programmer pergi ke toko kelontong. Istrinya berpesan: 'Beli 1 botol susu, dan jika ada telur, beli 10.' Dia pulang membawa 10 botol susu karena telurnya ada.",
  "Kenapa Java programmer pakai kacamata? Karena mereka tidak bisa C# (C sharp).",
  "Status error favorit developer: 'It works on my machine!'",
  "Hardware adalah bagian komputer yang bisa kamu tendang; software adalah bagian yang cuma bisa kamu kutuk.",
  "Bugs di production bukan kesalahan, itu adalah 'unplanned dynamic features'.",
  "Algoritma: Kata yang digunakan programmer ketika mereka tidak ingin menjelaskan apa yang sebenarnya mereka buat.",
];

const FORTUNE_QUOTES = [
  "\"Talk is cheap. Show me the code.\" — Linus Torvalds",
  "\"Simplicity is prerequisite for reliability.\" — Edsger W. Dijkstra",
  "\"Make it work, make it right, make it fast.\" — Kent Beck",
  "\"The only way to do great work is to love what you do.\" — Steve Jobs",
  "\"First, solve the problem. Then, write the code.\" — John Johnson",
  "\"Any fool can write code that a computer can understand. Good programmers write code that humans can understand.\" — Martin Fowler",
  "\"Experience is the name everyone gives to their mistakes.\" — Oscar Wilde",
];

const QUIZ_QUESTIONS = [
  {
    q: "Apa fungsi utama direktif 'use client' di Next.js App Router?",
    options: [
      "[A] Mengubah halaman menjadi Single Page Application murni",
      "[B] Menandai komponen agar dieksekusi di lingkungan peramban (Client Component)",
      "[C] Mengaktifkan koneksi WebSocket otomatis ke server",
    ],
    correct: 'B',
    explanation: "'use client' memberitahu Next.js bundler bahwa komponen menggunakan hooks interaktif (useState, useEffect) dan dieksekusi di sisi klien.",
  },
  {
    q: "Metrik Core Web Vitals mana yang mengukur stabilitas visual halaman?",
    options: [
      "[A] Largest Contentful Paint (LCP)",
      "[B] Interaction to Next Paint (INP)",
      "[C] Cumulative Layout Shift (CLS)",
    ],
    correct: 'C',
    explanation: "Cumulative Layout Shift (CLS) mengukur perpindahan tak terduga dari elemen-elemen layout saat halaman dimuat.",
  },
  {
    q: "Jurusan apa yang ditekuni Nara Andra Tyaga di SMK Wikrama Bogor?",
    options: [
      "[A] Pengembangan Perangkat Lunak & Gim (PPLG)",
      "[B] Teknik Komputer dan Jaringan (TKJ)",
      "[C] Desain Komunikasi Visual (DKV)",
    ],
    correct: 'A',
    explanation: "Nara menempuh studi di jurusan PPLG (Pengembangan Perangkat Lunak & Gim) SMK Wikrama Bogor.",
  },
];

export function DeveloperTerminal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scanlines, setScanlines] = useState(false);
  const [terminalColor, setTerminalColor] = useState<TerminalColor>('matrix');
  const [fontSize, setFontSize] = useState<TerminalFontSize>('md');
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<OutputLine[]>([]);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [showMatrix, setShowMatrix] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [activeChipCategory, setActiveChipCategory] = useState<'all' | 'file' | 'portfolio' | 'sys' | 'git' | 'fun'>('all');

  // Virtual File System State
  const [currentDir, setCurrentDir] = useState<string>('~');
  const [virtualFs, setVirtualFs] = useState<Record<string, { type: 'dir' | 'file'; size: string; date: string; content?: string }>>({
    'about.md': { type: 'file', size: '1.4K', date: 'Oct 18 10:24', content: '# About Nara Andra Tyaga\nWeb Developer berorientasi estetika tinggi dan performa murni. Siswa SMK Wikrama Bogor jurusan PPLG.' },
    'skills.json': { type: 'file', size: '2.1K', date: 'Oct 18 11:00', content: '{\n  "frontend": ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"],\n  "backend": ["Laravel", "Node.js", "Express", "RESTful API"],\n  "database": ["MySQL", "PostgreSQL", "Firebase Firestore", "Supabase"],\n  "tools": ["Git", "GitHub", "Vercel", "Figma", "Docker", "Linux"]\n}' },
    'package.json': { type: 'file', size: '3.0K', date: 'Oct 18 12:15', content: '{\n  "name": "nara-portfolio",\n  "version": "3.5.0",\n  "private": true,\n  "framework": "Next.js 15 (App Router)",\n  "styling": "Tailwind CSS + Framer Motion",\n  "author": "Nara Andra Tyaga <naraandratyaga@gmail.com>"\n}' },
    'README.md': { type: 'file', size: '890B', date: 'Oct 18 09:30', content: '# Nara Andra Tyaga Portfolio\nBuilt with Next.js 15, TypeScript, Tailwind CSS, 9 dynamic theme archetypes, and zero Cumulative Layout Shift.' },
    'contact.txt': { type: 'file', size: '340B', date: 'Oct 18 14:00', content: 'Email: naraandratyaga@gmail.com\nWhatsApp: +62 856-9299-4469\nGitHub: https://github.com/andratyg\nLinkedIn: https://linkedin.com/in/nara-andra-tyaga' },
    'id_rsa.pub': { type: 'file', size: '564B', date: 'Oct 18 08:00', content: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBXnaraAndraTyagaPublicAuthKeyPortfolio2026 nara@wikrama.sch.id' },
    'setup.sh': { type: 'file', size: '420B', date: 'Oct 18 13:45', content: '#!/bin/bash\necho "Menyiapkan environment..."\nnpm install\nnpm run dev\necho "Portofolio siap diakses di localhost:9002!"' },
  });

  // Interactive Game States
  const [guessGame, setGuessGame] = useState<{ active: boolean; target: number; attempts: number }>({ active: false, target: 0, attempts: 0 });
  const [quizGame, setQuizGame] = useState<{ active: boolean; currentQ: number; score: number }>({ active: false, currentQ: 0, score: 0 });

  const sessionStartRef = useRef<number>(Date.now());
  const { theme, setTheme } = useTheme();
  const { language } = useLanguage();
  const { soundEnabled, toggleSound, play } = useAudioFX();
  const store = useProjectStore();
  const { unlockBadge, isBadgeUnlocked, setModalOpen, progress } = useAchievements();

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const themeStyle = TERMINAL_THEMES[terminalColor] || TERMINAL_THEMES.matrix;

  // Initialize terminal banner
  useEffect(() => {
    if (history.length === 0) {
      setHistory([
        {
          id: 'banner',
          type: 'info',
          component: (
            <div className="space-y-1.5 mb-2 select-none">
              <pre className={cn("font-mono text-[9px] sm:text-xs leading-none font-bold", themeStyle.textColor)}>
                {ASCII_BANNER}
              </pre>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={cn("font-bold", themeStyle.promptUser)}>
                  Nara Andra Tyaga — Interactive Developer Terminal
                </span>
                <span className={cn("px-1.5 py-0.2 rounded text-[10px] font-mono border", themeStyle.accentBadge)}>
                  v3.5 Ultimate
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {COMMAND_LIST.length} Perintah Aktif
                </span>
              </div>
              <p className="text-slate-400 text-xs">
                Ketik <span className="text-yellow-300 font-bold">help</span> untuk daftar seluruh perintah, <span className="text-cyan-300 font-bold">neofetch</span> untuk info sistem, atau <span className="text-emerald-300 font-bold">ls</span> untuk menjelajahi berkas virtual.
              </p>
            </div>
          ),
        },
      ]);
    }
  }, [history.length, themeStyle]);

  // Generate ASCII Calendar for current month
  const generateAsciiCalendar = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const today = now.getDate();
    const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    
    const firstDay = new Date(year, month, 1).getDay(); // 0 is Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let calStr = `    ${monthNames[month]} ${year}\n`;
    calStr += `Su Mo Tu We Th Fr Sa\n`;

    let line = "   ".repeat(firstDay);
    for (let day = 1; day <= daysInMonth; day++) {
      const dayStr = day === today ? `[${day.toString().padStart(2, ' ')}]` : day.toString().padStart(2, ' ') + ' ';
      line += dayStr;
      if ((firstDay + day) % 7 === 0 || day === daysInMonth) {
        calStr += line + '\n';
        line = '';
      }
    }
    return calStr;
  };

  // Pure, Zero-Eval Math Evaluator (100% Compliant with Strict CSP & Trusted Types)
  const safeEval = (expr: string): string => {
    try {
      const sanitized = expr.replace(/[^0-9+\-*/().%\s^]/g, '');
      if (!sanitized.trim()) return 'Masukkan ekspresi matematika. Contoh: calc 1024 * 768 / 60';

      // Tokenize
      const tokens: string[] = [];
      let i = 0;
      while (i < sanitized.length) {
        const char = sanitized[i];
        if (/\s/.test(char)) {
          i++;
          continue;
        }
        if (/[0-9.]/.test(char)) {
          let numStr = '';
          while (i < sanitized.length && /[0-9.]/.test(sanitized[i])) {
            numStr += sanitized[i];
            i++;
          }
          tokens.push(numStr);
          continue;
        }
        if (['+', '-', '*', '/', '%', '^', '(', ')'].includes(char)) {
          tokens.push(char);
          i++;
          continue;
        }
        i++;
      }

      if (tokens.length === 0) return 'Ekspresi kosong.';

      // Recursive descent parser
      let pos = 0;
      const peek = () => tokens[pos];
      const consume = (expected?: string) => {
        const token = tokens[pos];
        if (expected && token !== expected) throw new Error(`Expected ${expected}`);
        pos++;
        return token;
      };

      const parseFactor = (): number => {
        const token = peek();
        if (token === '+') {
          consume('+');
          return parseFactor();
        }
        if (token === '-') {
          consume('-');
          return -parseFactor();
        }
        if (token === '(') {
          consume('(');
          const val = parseExpr();
          consume(')');
          return val;
        }
        if (token && /^[0-9]+(\.[0-9]+)?$/.test(token)) {
          consume();
          return parseFloat(token);
        }
        throw new Error('Unexpected token');
      };

      const parsePower = (): number => {
        let left = parseFactor();
        while (peek() === '^') {
          consume('^');
          const right = parseFactor();
          left = Math.pow(left, right);
        }
        return left;
      };

      const parseTerm = (): number => {
        let left = parsePower();
        while (peek() === '*' || peek() === '/' || peek() === '%') {
          const op = consume();
          const right = parsePower();
          if (op === '*') left = left * right;
          else if (op === '/') {
            if (right === 0) throw new Error('Division by zero');
            left = left / right;
          } else if (op === '%') {
            left = left % right;
          }
        }
        return left;
      };

      const parseExpr = (): number => {
        let left = parseTerm();
        while (peek() === '+' || peek() === '-') {
          const op = consume();
          const right = parseTerm();
          if (op === '+') left = left + right;
          else if (op === '-') left = left - right;
        }
        return left;
      };

      const result = parseExpr();
      if (pos !== tokens.length) throw new Error('Unexpected extra tokens');
      if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
        return `= ${result.toLocaleString('id-ID', { maximumFractionDigits: 6 })}`;
      }
      return 'Hasil kalkulasi tidak terhingga.';
    } catch {
      return 'Format ekspresi tidak valid. Contoh: calc 1024 * 768 / 60';
    }
  };

  // Command executor
  const executeCommand = useCallback((cmdRaw: string) => {
    const trimmed = cmdRaw.trim();
    if (!trimmed) return;

    play('tab');
    const parts = trimmed.split(' ');
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const fullArg = args.join(' ');

    setCmdHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);

    unlockBadge('cli-hacker');

    const newEntries: OutputLine[] = [
      {
        id: `in-${Date.now()}`,
        type: 'input',
        text: trimmed,
      },
    ];

    // Check if active game intercepts command
    if (guessGame.active && cmd === 'guess' && args[0]) {
      const guessNum = parseInt(args[0], 10);
      if (isNaN(guessNum)) {
        newEntries.push({ id: `out-${Date.now()}`, type: 'error', text: 'Masukkan angka yang valid! Contoh: guess 45' });
      } else {
        const nextAttempts = guessGame.attempts + 1;
        if (guessNum === guessGame.target) {
          play('success');
          setShowConfetti(true);
          unlockBadge('code-breaker');
          setGuessGame({ active: false, target: 0, attempts: 0 });
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'success',
            component: (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-400/40 text-xs space-y-1">
                <p className="text-emerald-300 font-bold text-sm">BINGO! TEBAKAN ANDA TEPAT!</p>
                <p className="text-slate-200">
                  Angka rahasia memang <span className="font-bold text-yellow-300">{guessNum}</span>! Berhasil ditebak dalam <span className="font-bold text-cyan-300">{nextAttempts}</span> percobaan.
                </p>
                <p className="text-cyan-300 font-bold text-[11px]">
                  ★ LENCANA TERBUKA: Pemecah Kode (Code Breaker)!
                </p>
                <p className="text-emerald-400 text-[11px]">Ketik &apos;guess&apos; lagi jika ingin bermain ronde baru!</p>
              </div>
            ),
          });
        } else if (guessNum < guessGame.target) {
          setGuessGame((prev) => ({ ...prev, attempts: nextAttempts }));
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'info',
            text: `[LOW] Terlalu RENDAH! Coba angka yang lebih besar dari ${guessNum}. (Percobaan ke-${nextAttempts})`,
          });
        } else {
          setGuessGame((prev) => ({ ...prev, attempts: nextAttempts }));
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'info',
            text: `[HIGH] Terlalu TINGGI! Coba angka yang lebih kecil dari ${guessNum}. (Percobaan ke-${nextAttempts})`,
          });
        }
      }
      setHistory((prev) => [...prev, ...newEntries]);
      return;
    }

    if (quizGame.active && cmd === 'quiz' && args[0]) {
      const chosenLetter = args[0].toUpperCase();
      const current = QUIZ_QUESTIONS[quizGame.currentQ];
      if (chosenLetter !== 'A' && chosenLetter !== 'B' && chosenLetter !== 'C') {
        newEntries.push({ id: `out-${Date.now()}`, type: 'error', text: 'Jawab dengan format: quiz A, quiz B, atau quiz C.' });
      } else {
        const isCorrect = chosenLetter === current.correct;
        const nextScore = isCorrect ? quizGame.score + 1 : quizGame.score;
        const nextQ = quizGame.currentQ + 1;

        if (isCorrect) play('success');
        else play('click');

        newEntries.push({
          id: `out-${Date.now()}`,
          type: isCorrect ? 'success' : 'error',
          component: (
            <div className={cn("p-2.5 rounded-lg border text-xs space-y-1 my-1", isCorrect ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300" : "bg-rose-950/30 border-rose-500/30 text-rose-300")}>
              <p className="font-bold">{isCorrect ? '✓ Jawaban Anda Benar!' : `✗ Kurang Tepat! Jawaban yang benar adalah [${current.correct}].`}</p>
              <p className="text-slate-300 text-[11px]">{current.explanation}</p>
            </div>
          ),
        });

        if (nextQ < QUIZ_QUESTIONS.length) {
          setQuizGame({ active: true, currentQ: nextQ, score: nextScore });
          const qNext = QUIZ_QUESTIONS[nextQ];
          newEntries.push({
            id: `q-${Date.now()}`,
            type: 'info',
            component: (
              <div className="p-3 rounded-xl bg-slate-900/60 border border-cyan-500/30 text-xs space-y-1.5 my-1">
                <p className="text-yellow-300 font-bold">Pertanyaan {nextQ + 1} / {QUIZ_QUESTIONS.length}:</p>
                <p className="text-slate-100 font-semibold">{qNext.q}</p>
                <div className="space-y-0.5 text-slate-300 text-[11px]">
                  {qNext.options.map((opt, i) => (
                    <p key={i}>{opt}</p>
                  ))}
                </div>
                <p className="text-cyan-400 text-[10px] italic">Ketik &apos;quiz A&apos;, &apos;quiz B&apos;, atau &apos;quiz C&apos; untuk menjawab.</p>
              </div>
            ),
          });
        } else {
          setQuizGame({ active: false, currentQ: 0, score: 0 });
          setShowConfetti(true);
          if (nextScore >= 2) {
            unlockBadge('quiz-champion');
          }
          newEntries.push({
            id: `done-${Date.now()}`,
            type: 'success',
            component: (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-400/40 text-xs space-y-1.5 my-1">
                <p className="text-emerald-300 font-bold text-sm">
                  {nextScore === QUIZ_QUESTIONS.length ? 'SEMPURNA! SEMUA JAWABAN TEPAT!' : 'KUIS SELESAI DENGAN BAIK!'}
                </p>
                <p className="text-slate-200">
                  Skor Akhir Anda: <span className="font-bold text-yellow-300">{nextScore}</span> / {QUIZ_QUESTIONS.length}.
                </p>
                {nextScore >= 2 && (
                  <p className="text-cyan-300 font-bold text-[11px]">
                    ★ LENCANA TERBUKA: Jawara Kuis Dev (Quiz Champion)!
                  </p>
                )}
                <p className="text-slate-400 text-[10px]">Ketik &apos;quiz&apos; lagi jika ingin mengulang ronde baru.</p>
              </div>
            ),
          });
        }
      }
      setHistory((prev) => [...prev, ...newEntries]);
      return;
    }

    // Main Switch Handling
    switch (cmd) {
      case 'help':
      case '?':
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'info',
          component: (
            <div className="space-y-2 my-1 text-xs">
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-1">
                <p className="text-yellow-300 font-bold">Daftar Lengkap Perintah Terminal Interaktif:</p>
                <span className="text-[10px] text-slate-500 font-mono">{COMMAND_LIST.length} perintah</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-xs">
                {COMMAND_LIST.map((c) => (
                  <div key={c.cmd} className="flex items-baseline gap-2">
                    <span className={cn("font-bold shrink-0 font-mono", themeStyle.promptSymbol)}>
                      {c.cmd}
                    </span>
                    <span className="text-slate-400 text-[11px] truncate">
                      {c.desc}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 text-slate-400 text-[11px] mt-2 pt-1.5 border-t border-white/5">
                <span><strong className="text-slate-200">Tips:</strong> Tekan <kbd className="px-1 py-0.5 rounded bg-white/10 text-white font-mono">Tab</kbd> atau <kbd className="px-1 py-0.5 rounded bg-white/10 text-white font-mono">→</kbd> untuk auto-complete.</span>
                <span>Gunakan <kbd className="px-1 py-0.5 rounded bg-white/10 text-white font-mono">↑</kbd> <kbd className="px-1 py-0.5 rounded bg-white/10 text-white font-mono">↓</kbd> untuk riwayat perintah.</span>
              </div>
            </div>
          ),
        });
        break;

      // ==================== NAVIGASI & BERKAS ====================
      case 'pwd':
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          text: currentDir === '~' ? '/home/nara/portfolio' : `/home/nara/portfolio/${currentDir.replace(/^~\/?/, '')}`,
        });
        break;

      case 'cd': {
        const target = args[0] || '~';
        if (target === '~' || target === '/' || target === '') {
          setCurrentDir('~');
          newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: '✓ Pindah ke direktori utama (~)' });
        } else if (target === '..' || target === '../') {
          setCurrentDir('~');
          newEntries.push({ id: `out-${Date.now()}`, type: 'info', text: '✓ Pindah ke direktori induk (~)' });
        } else if (['projects', 'blog', 'certs', 'src'].includes(target.toLowerCase().replace(/\/$/, ''))) {
          setCurrentDir(`~/${target.toLowerCase().replace(/\/$/, '')}`);
          newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: `✓ Pindah ke direktori ~/${target}` });
        } else {
          newEntries.push({ id: `out-${Date.now()}`, type: 'error', text: `cd: tidak ada direktori bernama '${target}'. Pilihan: projects, blog, certs, ~` });
        }
        break;
      }

      case 'ls':
      case 'dir': {
        const isLong = args.includes('-l') || args.includes('-la') || args.includes('-al');
        if (currentDir === '~/projects') {
          const projs = store?.projects || [];
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            component: (
              <div className="space-y-1 text-xs font-mono my-1">
                <p className="text-cyan-300 font-bold">Isi direktori ~/projects ({projs.length} berkas):</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
                  {projs.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 text-slate-300">
                      <FileText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-emerald-300 font-semibold">{p.id || `project-${i + 1}`}.md</span>
                      <span className="text-slate-500 text-[10px]">({p.type || 'web'})</span>
                    </div>
                  ))}
                </div>
              </div>
            ),
          });
        } else if (currentDir === '~/blog') {
          const blogs = store?.blogs || [];
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            component: (
              <div className="space-y-1 text-xs font-mono my-1">
                <p className="text-cyan-300 font-bold">Isi direktori ~/blog ({blogs.length} artikel):</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
                  {blogs.map((b, i) => (
                    <div key={i} className="flex items-center gap-2 text-slate-300">
                      <BookOpen className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                      <span className="text-yellow-200 font-semibold">{b.slug}.md</span>
                    </div>
                  ))}
                </div>
              </div>
            ),
          });
        } else {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            component: (
              <div className="space-y-1 text-xs font-mono my-1">
                {isLong ? (
                  <div className="space-y-0.5 text-[11px] text-slate-300">
                    <p className="text-slate-500">total 48</p>
                    <p><span className="text-cyan-400">drwxr-xr-x</span>  4 nara staff   128B Oct 18 10:00 <span className="text-cyan-300 font-bold">projects/</span></p>
                    <p><span className="text-cyan-400">drwxr-xr-x</span>  4 nara staff   128B Oct 18 10:00 <span className="text-cyan-300 font-bold">blog/</span></p>
                    <p><span className="text-cyan-400">drwxr-xr-x</span>  4 nara staff   128B Oct 18 10:00 <span className="text-cyan-300 font-bold">certs/</span></p>
                    {Object.entries(virtualFs).map(([name, meta]) => (
                      <p key={name}>
                        <span className="text-slate-400">-rw-r--r--</span>  1 nara staff  {meta.size.padStart(5, ' ')} {meta.date} <span className={name.endsWith('.sh') ? 'text-emerald-400 font-bold' : name.endsWith('.json') ? 'text-amber-300' : 'text-slate-200'}>{name}</span>
                      </p>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <span className="text-cyan-300 font-bold flex items-center gap-1.5"><Folder className="w-3.5 h-3.5 text-cyan-400" /> projects/</span>
                    <span className="text-cyan-300 font-bold flex items-center gap-1.5"><Folder className="w-3.5 h-3.5 text-cyan-400" /> blog/</span>
                    <span className="text-cyan-300 font-bold flex items-center gap-1.5"><Folder className="w-3.5 h-3.5 text-cyan-400" /> certs/</span>
                    {Object.keys(virtualFs).map((file) => (
                      <span key={file} className={cn("flex items-center gap-1.5", file.endsWith('.sh') ? 'text-emerald-400 font-bold' : file.endsWith('.json') ? 'text-amber-300' : 'text-slate-200')}>
                        <FileText className="w-3 h-3 text-slate-500 shrink-0" /> {file}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ),
          });
        }
        break;
      }

      case 'cat': {
        if (args.length === 0) {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'info',
            text: "Gunakan: cat <nama-file>. Contoh: cat about.md, cat skills.json, cat package.json",
          });
        } else {
          const file = args[0].toLowerCase();
          const targetItem = virtualFs[file];
          if (targetItem?.content) {
            newEntries.push({
              id: `out-${Date.now()}`,
              type: 'output',
              component: (
                <pre className="p-3 rounded-lg bg-black/50 border border-white/10 text-xs text-slate-200 overflow-x-auto my-1 font-mono">
                  {targetItem.content}
                </pre>
              ),
            });
          } else {
            newEntries.push({
              id: `out-${Date.now()}`,
              type: 'error',
              text: `cat: ${args[0]}: Berkas tidak ditemukan. Ketik 'ls' untuk melihat berkas yang ada.`,
            });
          }
        }
        break;
      }

      case 'touch': {
        const fname = args[0];
        if (!fname) {
          newEntries.push({ id: `out-${Date.now()}`, type: 'error', text: 'Gunakan: touch <nama-berkas>' });
        } else {
          setVirtualFs((prev) => ({
            ...prev,
            [fname]: { type: 'file', size: '0B', date: 'Just now', content: `# Berkas baru: ${fname}` },
          }));
          newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: `✓ Berkas virtual '${fname}' berhasil dibuat.` });
        }
        break;
      }

      case 'mkdir': {
        const dname = args[0];
        if (!dname) {
          newEntries.push({ id: `out-${Date.now()}`, type: 'error', text: 'Gunakan: mkdir <nama-folder>' });
        } else {
          newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: `✓ Folder virtual '${dname}' berhasil dibuat.` });
        }
        break;
      }

      // ==================== DIAGNOSTIK & SISTEM ====================
      case 'neofetch':
      case 'fastfetch':
      case 'sysinfo': {
        const uptimeMin = Math.floor((Date.now() - sessionStartRef.current) / 60000);
        const uptimeSec = Math.floor(((Date.now() - sessionStartRef.current) % 60000) / 1000);
        const res = typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '1920x1080';
        const activeThemeName = THEME_CONFIGS[theme]?.name[language] || THEME_CONFIGS[theme]?.name?.id || theme;

        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="flex flex-col sm:flex-row gap-4 p-3 rounded-xl bg-black/40 border border-emerald-500/20 my-1 font-mono text-xs">
              <div className="text-emerald-400 select-none font-bold shrink-0 leading-tight">
                <pre className="text-[10px] sm:text-xs">
{`   /\\_/\\    
  ( o.o )   
   > ^ <    
  ───────   
  NAT-DEV   `}
                </pre>
              </div>
              <div className="space-y-1 text-xs flex-1">
                <p className="text-emerald-300 font-bold">
                  nara<span className="text-slate-400">@</span>portfolio-mac
                </p>
                <p className="text-slate-600 text-[10px]">---------------------------</p>
                <div className="space-y-0.5 text-[11px]">
                  <p><span className="text-yellow-400 font-bold">OS:</span> PortfolioOS v3.5 (Next.js 15 App Router)</p>
                  <p><span className="text-yellow-400 font-bold">Host:</span> Vercel Edge Serverless Platform</p>
                  <p><span className="text-yellow-400 font-bold">Kernel:</span> React 19 • TypeScript 5.7 • Tailwind CSS</p>
                  <p><span className="text-yellow-400 font-bold">Uptime:</span> {uptimeMin}m {uptimeSec}s</p>
                  <p><span className="text-yellow-400 font-bold">Shell:</span> zsh 5.9 (x86_64-portfolio-dev)</p>
                  <p><span className="text-yellow-400 font-bold">Resolution:</span> {res}</p>
                  <p><span className="text-yellow-400 font-bold">Theme:</span> {activeThemeName}</p>
                  <p><span className="text-yellow-400 font-bold">Audio FX:</span> {soundEnabled ? 'Active [ON]' : 'Muted [OFF]'}</p>
                  <p><span className="text-yellow-400 font-bold">Education:</span> SMK Wikrama Bogor (PPLG)</p>
                  <p><span className="text-yellow-400 font-bold">Specialty:</span> Full-Stack Web Development</p>
                </div>
                <div className="flex gap-1 pt-1.5">
                  <span className="w-3 h-3 rounded-sm bg-black border border-white/20 inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-rose-500 inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-yellow-400 inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-blue-500 inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-purple-500 inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-cyan-400 inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-white inline-block" />
                </div>
              </div>
            </div>
          ),
        });
        break;
      }

      case 'top':
      case 'htop': {
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="p-3 rounded-xl bg-black/60 border border-emerald-500/30 text-xs font-mono space-y-2 my-1">
              <div className="flex justify-between text-slate-300 border-b border-white/10 pb-1.5">
                <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 animate-pulse" /> SYSTEM TASK MONITOR
                </span>
                <span className="text-yellow-300">Tasks: 6 total, 2 running, 4 sleeping</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span>CPU [||||||||||||||||||||....................] 38.4%</span>
                  <span className="text-cyan-300">4 Cores @ 3.2 GHz</span>
                </div>
                <div className="flex justify-between">
                  <span>MEM [|||||||||||||||.........................] 28.1% (2.2GB / 8.0GB)</span>
                  <span className="text-emerald-300">Swap: 0 / 2GB</span>
                </div>
              </div>
              <div className="pt-1 text-[11px] text-slate-300 border-t border-white/10">
                <div className="grid grid-cols-5 font-bold text-slate-400 pb-0.5">
                  <span>PID</span>
                  <span>USER</span>
                  <span>CPU%</span>
                  <span>MEM%</span>
                  <span>COMMAND</span>
                </div>
                <div className="grid grid-cols-5 text-emerald-400">
                  <span>1024</span>
                  <span>nara</span>
                  <span>18.2</span>
                  <span>8.4</span>
                  <span>next-server:app</span>
                </div>
                <div className="grid grid-cols-5 text-cyan-300">
                  <span>1025</span>
                  <span>nara</span>
                  <span>12.0</span>
                  <span>6.1</span>
                  <span>turbopack-jit</span>
                </div>
                <div className="grid grid-cols-5 text-purple-300">
                  <span>1088</span>
                  <span>nara</span>
                  <span>4.8</span>
                  <span>4.2</span>
                  <span>gemini-advisor</span>
                </div>
                <div className="grid grid-cols-5 text-yellow-300">
                  <span>1102</span>
                  <span>nara</span>
                  <span>2.1</span>
                  <span>2.0</span>
                  <span>audio-fx-synth</span>
                </div>
                <div className="grid grid-cols-5 text-slate-400">
                  <span>1150</span>
                  <span>nara</span>
                  <span>0.5</span>
                  <span>1.0</span>
                  <span>coffee-daemon</span>
                </div>
              </div>
            </div>
          ),
        });
        break;
      }

      case 'ping': {
        const target = args[0] || '1.1.1.1';
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="p-3 rounded-lg bg-black/40 border border-cyan-500/20 text-xs font-mono space-y-1 my-1">
              <p className="text-cyan-300 font-bold">PING {target} ({target}): 56 data bytes</p>
              <p className="text-slate-300">64 bytes from {target}: icmp_seq=0 ttl=58 time=11.24 ms</p>
              <p className="text-slate-300">64 bytes from {target}: icmp_seq=1 ttl=58 time=12.18 ms</p>
              <p className="text-slate-300">64 bytes from {target}: icmp_seq=2 ttl=58 time=10.95 ms</p>
              <p className="text-slate-300">64 bytes from {target}: icmp_seq=3 ttl=58 time=11.82 ms</p>
              <p className="text-emerald-400 pt-1 border-t border-white/10 text-[11px]">
                --- {target} ping statistics ---<br />
                4 packets transmitted, 4 received, 0% packet loss, rtt min/avg/max = 10.95/11.54/12.18 ms
              </p>
            </div>
          ),
        });
        break;
      }

      case 'curl': {
        const url = args[0] || '/api/profile';
        if (url.includes('profile')) {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            component: (
              <pre className="p-3 rounded-lg bg-black/50 border border-white/10 text-xs text-emerald-300 overflow-x-auto my-1 font-mono">
{`HTTP/2 200 OK
content-type: application/json; charset=utf-8
x-powered-by: Next.js 15
server: Vercel

{
  "name": "Nara Andra Tyaga",
  "school": "SMK Wikrama Bogor",
  "status": "Available for Projects & Internships",
  "location": "Bogor, Jawa Barat, Indonesia"
}`}
              </pre>
            ),
          });
        } else {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            text: `HTTP/2 200 OK\nFetched content from: ${url}\nResponse length: 1,428 bytes`,
          });
        }
        break;
      }

      case 'speedtest':
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="p-3 rounded-xl bg-black/50 border border-yellow-500/30 text-xs font-mono space-y-1.5 my-1">
              <p className="text-yellow-300 font-bold flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5" /> BENCHMARK NETWORK & BUNDLE SPEEDTEST
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                <div className="p-2 rounded bg-white/5 border border-white/5">
                  <span className="text-slate-400 block text-[10px]">PING / LATENCY</span>
                  <span className="text-emerald-400 font-bold text-sm">8.4 ms</span>
                </div>
                <div className="p-2 rounded bg-white/5 border border-white/5">
                  <span className="text-slate-400 block text-[10px]">DOWNLOAD</span>
                  <span className="text-cyan-300 font-bold text-sm">94.8 Mbps</span>
                </div>
                <div className="p-2 rounded bg-white/5 border border-white/5">
                  <span className="text-slate-400 block text-[10px]">UPLOAD</span>
                  <span className="text-purple-300 font-bold text-sm">48.2 Mbps</span>
                </div>
              </div>
              <p className="text-slate-400 text-[11px]">✓ First Contentful Paint: 0.4s • Core Web Vitals: 100/100 (Clean)</p>
            </div>
          ),
        });
        break;

      case 'env':
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <pre className="p-3 rounded-lg bg-black/50 border border-white/10 text-xs text-slate-300 overflow-x-auto my-1 font-mono">
{`NODE_ENV=production
NEXT_PUBLIC_SITE_URL=https://nara.id
NEXT_PUBLIC_APP_ENV=edge-serverless
NEXT_PUBLIC_DEFAULT_LANG=id
NEXT_PUBLIC_ACTIVE_THEME=${theme}
DATABASE_URL=postgres://nara:********@db.production.internal:5432/portfolio
CREATIVE_JUICE=100%
COFFEE_LEVEL=MAXIMUM`}
            </pre>
          ),
        });
        break;

      case 'uname':
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          text: 'Darwin nara-portfolio-mac 24.1.0 Darwin Kernel Version 24.1.0: arm64/Next.js 15 Vercel Edge Runtime',
        });
        break;

      case 'uptime': {
        const uptimeMin = Math.floor((Date.now() - sessionStartRef.current) / 60000);
        const uptimeSec = Math.floor(((Date.now() - sessionStartRef.current) % 60000) / 1000);
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          text: `up ${uptimeMin} minutes, ${uptimeSec} seconds, 1 user, load average: 0.14, 0.09, 0.06`,
        });
        break;
      }

      case 'cal':
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <pre className="p-3 rounded-lg bg-black/40 border border-white/10 text-xs text-yellow-300 font-mono inline-block my-1 leading-tight">
              {generateAsciiCalendar()}
            </pre>
          ),
        });
        break;

      case 'weather':
      case 'cuaca':
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 text-xs space-y-1 my-1">
              <p className="text-cyan-300 font-bold">Bogor, Jawa Barat (Kota Hujan)</p>
              <p className="text-slate-200">Kondisi: Hujan Ringan / Sejuk Khas Pegunungan</p>
              <p className="text-slate-400 text-[11px]">Suhu: 24°C • Kelembapan: 88% • Angin: 12 km/jam Barat Daya</p>
              <p className="text-emerald-400 text-[11px] italic mt-1">&quot;Waktu terbaik untuk ngoding dan secangkir kopi hangat.&quot;</p>
            </div>
          ),
        });
        break;

      case 'date':
      case 'time': {
        const now = new Date();
        const dateStr = now.toLocaleDateString('id-ID', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
        const timeStr = now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          text: `${dateStr} • ${timeStr} WIB`,
        });
        break;
      }

      // ==================== GIT & BUILD ====================
      case 'git': {
        const sub = args[0]?.toLowerCase();
        if (sub === 'status') {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            component: (
              <div className="p-3 rounded-lg bg-black/40 border border-white/10 text-xs font-mono space-y-1 my-1">
                <p className="text-slate-300">On branch <span className="text-purple-400 font-bold">main</span></p>
                <p className="text-slate-400">Your branch is up to date with &apos;origin/main&apos;.</p>
                <p className="text-emerald-400 pt-1">nothing to commit, working tree clean ✓</p>
              </div>
            ),
          });
        } else if (sub === 'log') {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            component: (
              <div className="space-y-2 p-3 rounded-lg bg-black/40 border border-white/10 text-xs font-mono my-1">
                <div>
                  <p className="text-yellow-400 font-bold">commit f8b2a19 (HEAD -&gt; main, origin/main)</p>
                  <p className="text-slate-400 text-[11px]">Author: Nara Andra Tyaga &lt;naraandratyaga@gmail.com&gt;</p>
                  <p className="text-slate-400 text-[11px]">Date:   Sun Oct 18 17:30:00 2026 +0700</p>
                  <p className="text-slate-200 mt-1 pl-4">feat: upgrade developer terminal CLI with 40+ interactive commands</p>
                </div>
                <div>
                  <p className="text-yellow-400 font-bold">commit c34d8e2</p>
                  <p className="text-slate-400 text-[11px]">Date:   Sun Oct 18 16:40:00 2026 +0700</p>
                  <p className="text-slate-200 mt-1 pl-4">fix: tech stack icon contrast and visualizer card elevation</p>
                </div>
                <div>
                  <p className="text-yellow-400 font-bold">commit a719bc0</p>
                  <p className="text-slate-400 text-[11px]">Date:   Sun Oct 18 15:15:00 2026 +0700</p>
                  <p className="text-slate-200 mt-1 pl-4">feat: visionos dynamic island floating notification hud</p>
                </div>
              </div>
            ),
          });
        } else if (sub === 'branch') {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            text: '* main\n  feature/visionos-hud\n  hotfix/theme-engine',
          });
        } else if (sub === 'diff') {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            component: (
              <pre className="p-3 rounded-lg bg-black/50 border border-white/10 text-[11px] font-mono text-slate-300 overflow-x-auto my-1">
{`diff --git a/src/DeveloperTerminal.tsx b/src/DeveloperTerminal.tsx
index 4b82c19..e921d74 100644
--- a/src/DeveloperTerminal.tsx
+++ b/src/DeveloperTerminal.tsx
@@ -42,6 +42,12 @@
-  // basic commands only
+  // enhanced with virtual FS, interactive quiz, top, speedtest, git simulation
+  // 40+ interactive developer commands!`}
              </pre>
            ),
          });
        } else {
          newEntries.push({ id: `out-${Date.now()}`, type: 'info', text: 'Perintah git: git status | git log | git branch | git diff' });
        }
        break;
      }

      case 'npm': {
        const sub = args[0]?.toLowerCase();
        if (sub === 'test') {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            component: (
              <div className="p-3 rounded-lg bg-black/60 border border-emerald-500/30 text-xs font-mono space-y-1 my-1">
                <p className="text-emerald-400 font-bold">RUN  v2.1.9 /d/portofolio</p>
                <p className="text-emerald-300">✓ src/__tests__/theme.spec.ts (6 tests)</p>
                <p className="text-emerald-300">✓ src/__tests__/components.spec.ts (8 tests)</p>
                <p className="text-emerald-300">✓ src/__tests__/accessibility.spec.ts (6 tests)</p>
                <p className="text-slate-200 pt-1 font-bold">Test Files  3 passed (3)</p>
                <p className="text-slate-200">Tests       20 passed (20)</p>
                <p className="text-slate-400">Time        1.24s</p>
              </div>
            ),
          });
        } else if (sub === 'build') {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            component: (
              <div className="p-3 rounded-lg bg-black/60 border border-cyan-500/30 text-xs font-mono space-y-1 my-1">
                <p className="text-cyan-300 font-bold">▲ Next.js 15.5.15 Production Build</p>
                <p className="text-slate-300">Route (app)                              Size     First Load JS</p>
                <p className="text-slate-400">┌ ○ /                                    5.4 kB         98.2 kB</p>
                <p className="text-slate-400">├ ○ /experience                          3.2 kB         96.0 kB</p>
                <p className="text-slate-400">├ ○ /blog                                4.1 kB         97.5 kB</p>
                <p className="text-slate-400">└ λ /admin                               8.9 kB        102.4 kB</p>
                <p className="text-emerald-400 font-bold pt-1">✓ Compiled successfully in 3.4s</p>
              </div>
            ),
          });
        } else {
          newEntries.push({ id: `out-${Date.now()}`, type: 'info', text: 'Perintah npm: npm test | npm build' });
        }
        break;
      }

      // ==================== PORTOFOLIO & KONTEN ====================
      case 'whoami':
      case 'about': {
        const prof = store?.profile;
        const name = prof?.name || 'Nara Andra Tyaga';
        const role = language === 'id' ? (prof?.roleId || 'Full-Stack Web Developer') : (prof?.roleEn || 'Full-Stack Web Developer');
        const bio = language === 'id' ? (prof?.aboutMeId || 'Siswa SMK Wikrama Bogor yang berfokus pada pengembangan antarmuka web modern.') : (prof?.aboutMeEn || 'Student at SMK Wikrama Bogor focused on modern web applications.');

        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="space-y-1.5 p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 my-1 text-xs text-slate-300">
              <p className="text-emerald-400 font-bold text-sm">{name}</p>
              <p className="text-cyan-300 font-semibold">{role}</p>
              <p className="text-slate-300 leading-relaxed">{bio}</p>
              <div className="flex flex-wrap gap-4 pt-1.5 text-[11px] border-t border-emerald-500/20">
                <span>Bogor, Jawa Barat, Indonesia</span>
                <span>SMK Wikrama Bogor</span>
                <span>Terbuka untuk Magang & Proyek</span>
              </div>
            </div>
          ),
        });
        break;
      }

      case 'skills':
      case 'tech': {
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="space-y-2 my-1 text-xs">
              <p className="text-cyan-300 font-bold">Teknologi & Keahlian Teknis:</p>
              <div className="space-y-1.5">
                <div>
                  <div className="flex justify-between text-slate-300 text-[11px]">
                    <span>Frontend: React, Next.js, TypeScript, Tailwind CSS, Framer Motion</span>
                    <span className="text-emerald-400 font-mono">[██████████] 95%</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-300 text-[11px]">
                    <span>Backend: Laravel, Node.js, Express, RESTful APIs, Webhooks</span>
                    <span className="text-emerald-400 font-mono">[████████░░] 85%</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-300 text-[11px]">
                    <span>Database: MySQL, PostgreSQL, Firebase Firestore, Supabase</span>
                    <span className="text-emerald-400 font-mono">[████████░░] 80%</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-300 text-[11px]">
                    <span>Tools & DevOps: Git, GitHub, Vercel, Figma, Docker, Linux CLI</span>
                    <span className="text-emerald-400 font-mono">[█████████░] 90%</span>
                  </div>
                </div>
              </div>
            </div>
          ),
        });
        break;
      }

      case 'projects': {
        const projects = store?.projects || [];
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="space-y-2 my-1 text-xs">
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-1">
                <p className="text-emerald-300 font-bold">Koleksi Proyek Portofolio ({projects.length}):</p>
                <Link href="/projects" className="text-cyan-400 hover:underline text-[11px] flex items-center gap-1">
                  Lihat Semua Halaman <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
              <div className="space-y-1.5">
                {projects.slice(0, 6).map((p, idx) => (
                  <div key={p.id || idx} className="p-2 rounded-lg bg-white/5 border border-white/5 hover:border-emerald-500/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-200 font-bold">{p.titleId || p.titleEn}</span>
                      <div className="flex items-center gap-2 text-[11px]">
                        {p.demoUrl && (
                          <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">
                            [Live Demo]
                          </a>
                        )}
                        {p.githubUrl && (
                          <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:underline">
                            [GitHub]
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-slate-400 text-[11px] line-clamp-1 mt-0.5">
                      {p.shortDescriptionId || p.shortDescriptionEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ),
        });
        break;
      }

      case 'experience':
      case 'journey':
      case 'exp': {
        const exps = store?.experiences || [];
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="space-y-2 my-1 text-xs">
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-1">
                <p className="text-emerald-300 font-bold">Riwayat Pengalaman & Pendidikan:</p>
                <Link href="/experience" className="text-cyan-400 hover:underline text-[11px] flex items-center gap-1">
                  Buka Timeline <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
              <div className="space-y-2">
                {exps.length > 0 ? (
                  exps.map((e, idx) => (
                    <div key={e.id || idx} className="border-l-2 border-emerald-500/40 pl-3 py-0.5">
                      <p className="text-slate-200 font-bold text-xs">{e.titleId || e.titleEn}</p>
                      <p className="text-cyan-300 text-[11px]">{e.company} • <span className="text-slate-400">{e.year}</span></p>
                      <p className="text-slate-400 text-[11px] mt-0.5">{e.descriptionId || e.descriptionEn}</p>
                    </div>
                  ))
                ) : (
                  <div className="border-l-2 border-emerald-500/40 pl-3 py-0.5">
                    <p className="text-slate-200 font-bold text-xs">Pengembangan Perangkat Lunak & Gim (PPLG)</p>
                    <p className="text-cyan-300 text-[11px]">SMK Wikrama Bogor • <span className="text-slate-400">2023 - Sekarang</span></p>
                    <p className="text-slate-400 text-[11px] mt-0.5">Mempelajari arsitektur full-stack, Next.js, Laravel, best practices clean code, dan pengembangan aplikasi skala industri.</p>
                  </div>
                )}
              </div>
            </div>
          ),
        });
        break;
      }

      case 'certificates':
      case 'certs': {
        const certs = store?.certificates || [];
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="space-y-2 my-1 text-xs">
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-1">
                <p className="text-emerald-300 font-bold">Sertifikasi & Kredensial ({certs.length}):</p>
                <Link href="/certificates" className="text-cyan-400 hover:underline text-[11px] flex items-center gap-1">
                  Lihat Semua <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
              <div className="space-y-1">
                {certs.slice(0, 5).map((c, idx) => (
                  <div key={c.id || idx} className="flex items-center justify-between p-1.5 rounded hover:bg-white/5">
                    <div>
                      <p className="text-slate-200 font-semibold">{c.titleId || c.titleEn}</p>
                      <p className="text-slate-400 text-[10px]">{c.issuer} {c.year ? `• ${c.year}` : ''}</p>
                    </div>
                    {c.credentialUrl && (
                      <a href={c.credentialUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline text-[11px] shrink-0 ml-2">
                        [Kredensial]
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ),
        });
        break;
      }

      case 'blog':
      case 'posts': {
        const blogs = store?.blogs || [];
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="space-y-2 my-1 text-xs">
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-1">
                <p className="text-emerald-300 font-bold">Artikel Blog Terbaru ({blogs.length}):</p>
                <Link href="/blog" className="text-cyan-400 hover:underline text-[11px] flex items-center gap-1">
                  Halaman Blog <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
              <div className="space-y-1.5">
                {blogs.slice(0, 4).map((b, idx) => (
                  <div key={b.id || idx} className="p-1.5 rounded bg-white/5">
                    <Link href={`/blog/${b.slug}`} className="text-slate-200 font-semibold hover:text-emerald-400 transition-colors">
                      {b.titleId || b.titleEn}
                    </Link>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                      <span>{b.readingTime || '3 min'}</span>
                      {b.publishedAt && <span>• {b.publishedAt}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ),
        });
        break;
      }

      case 'stats': {
        const pCount = store?.projects?.length || 0;
        const cCount = store?.certificates?.length || 0;
        const bCount = store?.blogs?.length || 0;
        const sCount = store?.techSkills?.length || 4;
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="p-3 rounded-xl bg-black/50 border border-emerald-500/30 text-xs font-mono space-y-2 my-1">
              <p className="text-emerald-300 font-bold">RINGKASAN STATISTIK PORTOFOLIO</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="p-2 rounded bg-white/5">
                  <span className="text-slate-400 block text-[10px]">TOTAL PROYEK</span>
                  <span className="text-emerald-400 font-bold text-base">{pCount}</span>
                </div>
                <div className="p-2 rounded bg-white/5">
                  <span className="text-slate-400 block text-[10px]">SERTIFIKASI</span>
                  <span className="text-cyan-300 font-bold text-base">{cCount}</span>
                </div>
                <div className="p-2 rounded bg-white/5">
                  <span className="text-slate-400 block text-[10px]">ARTIKEL BLOG</span>
                  <span className="text-yellow-300 font-bold text-base">{bCount}</span>
                </div>
                <div className="p-2 rounded bg-white/5">
                  <span className="text-slate-400 block text-[10px]">TECH SKILLS</span>
                  <span className="text-purple-300 font-bold text-base">{sCount}</span>
                </div>
              </div>
              <div className="pt-1 border-t border-white/10 text-slate-400 text-[11px] flex justify-between">
                <span>Core Web Vitals: 100/100 (CLS 0.000)</span>
                <span>Tema: 9 Desain Unik</span>
              </div>
            </div>
          ),
        });
        break;
      }

      case 'search':
      case 'grep': {
        if (!fullArg) {
          newEntries.push({ id: `out-${Date.now()}`, type: 'error', text: 'Gunakan: search <kata kunci>. Contoh: search react' });
        } else {
          const q = fullArg.toLowerCase();
          const matchProjects = (store?.projects || []).filter((p) => (p.titleId || '').toLowerCase().includes(q) || (p.titleEn || '').toLowerCase().includes(q));
          const matchBlogs = (store?.blogs || []).filter((b) => (b.titleId || '').toLowerCase().includes(q) || (b.titleEn || '').toLowerCase().includes(q));
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'output',
            component: (
              <div className="space-y-1.5 text-xs my-1">
                <p className="text-yellow-300 font-bold">Hasil pencarian untuk &apos;{fullArg}&apos;:</p>
                {matchProjects.length === 0 && matchBlogs.length === 0 ? (
                  <p className="text-slate-400">Tidak ada konten yang cocok dengan kata kunci tersebut.</p>
                ) : (
                  <div className="space-y-1">
                    {matchProjects.map((p, idx) => (
                      <p key={idx} className="text-emerald-300">
                        [Proyek] <Link href={`/projects/${p.id}`} className="underline font-bold">{p.titleId || p.titleEn}</Link>
                      </p>
                    ))}
                    {matchBlogs.map((b, idx) => (
                      <p key={idx} className="text-cyan-300">
                        [Blog] <Link href={`/blog/${b.slug}`} className="underline font-bold">{b.titleId || b.titleEn}</Link>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ),
          });
        }
        break;
      }

      case 'contact':
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="space-y-1.5 my-1 text-xs">
              <p className="text-emerald-300 font-bold">Saluran Kontak Resmi:</p>
              <div className="space-y-1 text-slate-300">
                <p>WhatsApp: <a href="https://wa.me/6285692994469" target="_blank" rel="noopener noreferrer" className="text-emerald-400 underline font-mono">+62 856-9299-4469</a></p>
                <p>GitHub: <a href="https://github.com/andratyg" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline font-mono">github.com/andratyg</a></p>
                <p>LinkedIn: <a href="https://linkedin.com/in/nara-andra-tyaga" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline font-mono">linkedin.com/in/nara-andra-tyaga</a></p>
                <p>Halaman Kontak: <Link href="/contact" className="text-yellow-400 underline font-mono">/contact</Link> (Kirim pesan langsung via formulir)</p>
              </div>
            </div>
          ),
        });
        break;

      case 'share': {
        if (typeof window !== 'undefined') {
          navigator.clipboard.writeText(window.location.origin);
          play('success');
          notifyDynamicIsland({
            title: "Tautan Tersalin!",
            subtitle: "URL portofolio siap dibagikan",
            icon: "clipboard",
          });
        }
        newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: '✓ Tautan portofolio berhasil disalin ke clipboard!' });
        break;
      }

      case 'cv':
      case 'resume': {
        const cvUrl = store?.profile?.cvUrl;
        if (cvUrl) {
          window.open(cvUrl, '_blank');
          notifyDynamicIsland({
            title: "Membuka CV...",
            subtitle: "Dokumen CV resmi Nara Andra Tyaga",
            icon: "download",
          });
          newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: '✓ Membuka dokumen CV & Resume di tab baru.' });
        } else {
          newEntries.push({ id: `out-${Date.now()}`, type: 'error', text: 'Tautan CV belum diatur di profil.' });
        }
        break;
      }

      case 'repo':
      case 'github':
        window.open('https://github.com/andratyg/portofolio', '_blank');
        newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: '✓ Membuka repositori GitHub di tab baru: github.com/andratyg/portofolio' });
        break;

      // ==================== GAME & HIBURAN ====================
      case 'guess': {
        const secret = Math.floor(Math.random() * 100) + 1;
        setGuessGame({ active: true, target: secret, attempts: 0 });
        play('tab');
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'info',
          component: (
            <div className="p-3 rounded-xl bg-yellow-950/30 border border-yellow-500/30 text-xs space-y-1.5 my-1">
              <p className="text-yellow-300 font-bold text-sm">MINI-GAME: TEBAK ANGKA RAHASIA!</p>
              <p className="text-slate-200">
                Saya telah memilih angka acak antara <span className="text-emerald-400 font-bold">1 s/d 100</span>.
              </p>
              <p className="text-cyan-300 text-[11px]">
                Ketik <span className="font-bold font-mono">guess &lt;angka&gt;</span> untuk menebak (misal: <span className="font-mono">guess 50</span>).
              </p>
            </div>
          ),
        });
        break;
      }

      case 'quiz': {
        setQuizGame({ active: true, currentQ: 0, score: 0 });
        play('tab');
        const q0 = QUIZ_QUESTIONS[0];
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'info',
          component: (
            <div className="p-3 rounded-xl bg-slate-900/60 border border-cyan-500/30 text-xs space-y-1.5 my-1">
              <p className="text-cyan-300 font-bold text-sm">KUIS WEB DEV & PORTOFOLIO NARA</p>
              <p className="text-yellow-300 font-bold">Pertanyaan 1 / {QUIZ_QUESTIONS.length}:</p>
              <p className="text-slate-100 font-semibold">{q0.q}</p>
              <div className="space-y-0.5 text-slate-300 text-[11px]">
                {q0.options.map((opt, i) => (
                  <p key={i}>{opt}</p>
                ))}
              </div>
              <p className="text-cyan-400 text-[10px] italic">Ketik &apos;quiz A&apos;, &apos;quiz B&apos;, atau &apos;quiz C&apos; untuk menjawab.</p>
            </div>
          ),
        });
        break;
      }

      case 'cowsay': {
        const msg = fullArg || 'Nara Andra Tyaga is awesome!';
        const border = '-'.repeat(msg.length + 2);
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <pre className="text-emerald-400 text-xs font-mono leading-tight my-1">
{` ${border}
< ${msg} >
 ${border}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||`}
            </pre>
          ),
        });
        break;
      }

      case 'sl': {
        unlockBadge('easter-egg-hunter');
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <pre className="text-yellow-400 text-[10px] sm:text-xs font-mono leading-tight my-1 overflow-x-auto">
{`      ====        ________                ___________
  _D _|  |_______/        \\__I_I_____===__|_________|
   |(_)---  |   H\\________/ _____ \\   (|  NARA  |   |
   /     |==|   H   |  |   |     |   (| EXPRESS|   |
  |      |  |   H   |__--------------------------------
  | ________|___H__/__|_____/[][]~\\_______|       |
  |/ |   |_____ ===== |_________|~~~~~~~~~~~~~~~~~~|`}
            </pre>
          ),
        });
        break;
      }

      case 'coffee':
        unlockBadge('easter-egg-hunter');
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="flex items-center gap-4 p-3 rounded-xl bg-amber-950/20 border border-amber-900/30 text-xs font-mono my-1">
              <pre className="text-amber-400 text-xs leading-none">
{`      )  (
     (   ) )
      ) ( (
    _______)_
 .-'---------|  
( C|/\\/\\/\\/\\/|
 '-.---------|
   '---------'`}
              </pre>
              <div className="space-y-1">
                <p className="text-amber-200 font-bold">Fresh Espresso Brewed!</p>
                <p className="text-slate-300 text-[11px]">Kopi khas perbukitan Bogor yang hangat siap menemani sesi ngoding Anda.</p>
                <p className="text-amber-400 text-[10px] italic">&quot;Turning caffeine into elegant code.&quot;</p>
              </div>
            </div>
          ),
        });
        break;

      case 'joke':
      case 'dadjoke': {
        const randomJoke = PROGRAMMER_JOKES[Math.floor(Math.random() * PROGRAMMER_JOKES.length)];
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-xs my-1 space-y-1">
              <p className="text-yellow-300 font-bold">Programmer Joke:</p>
              <p className="text-slate-200 italic">{randomJoke}</p>
            </div>
          ),
        });
        break;
      }

      case 'fortune': {
        const randomFortune = FORTUNE_QUOTES[Math.floor(Math.random() * FORTUNE_QUOTES.length)];
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'output',
          component: (
            <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-xs my-1 space-y-1">
              <p className="text-emerald-300 font-bold">Fortune Quote:</p>
              <p className="text-slate-200 italic">{randomFortune}</p>
            </div>
          ),
        });
        break;
      }

      case 'confetti':
        setShowConfetti(true);
        play('success');
        newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: 'Woohoo! Konfeti perayaan ditembakkan!' });
        break;

      case 'matrix':
        setShowMatrix(true);
        unlockBadge('easter-egg-hunter');
        newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: 'Wake up, Neo... The Matrix has you. (Digital rain aktif 7 detik)' });
        break;

      case 'calc': {
        const res = safeEval(fullArg);
        newEntries.push({ id: `out-${Date.now()}`, type: 'output', text: res });
        break;
      }

      case 'sudo':
        if (args.join(' ').toLowerCase() === 'hire' || args.join(' ').toLowerCase() === 'hire-me') {
          play('success');
          unlockBadge('easter-egg-hunter');
          notifyDynamicIsland({
            title: "Hiring Offer Accepted!",
            subtitle: "Menghubungkan ke WhatsApp Nara...",
            icon: "sparkles",
          });
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'success',
            component: (
              <div className="space-y-1.5 p-3 rounded-xl bg-emerald-950/40 border border-emerald-400/40 text-xs">
                <p className="text-emerald-300 font-bold text-sm">Sudo Access Granted: HIRE INITIATIVE!</p>
                <p className="text-slate-200">
                  Terima kasih atas ketertarikan Anda untuk bekerja sama dengan Nara Andra Tyaga!
                </p>
                <p className="text-cyan-300 text-[11px]">
                  [✓] Status: Siap berkolaborasi & berkontribusi penuh.
                  <br />
                  [✓] Mengalihkan ke obrolan WhatsApp untuk diskusi lebih lanjut...
                </p>
                <a
                  href="https://wa.me/6285692994469?text=Halo%20Nara,%20saya%20tertarik%20dengan%20portofolio%20Anda%20dan%20ingin%20berdiskusi%20tentang%20peluang%20kerja%20sama!"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs transition-colors"
                >
                  Buka WhatsApp Sekarang →
                </a>
              </div>
            ),
          });
        } else {
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'error',
            text: `Perintah sudo '${fullArg}' tidak dikenali. Coba: sudo hire`,
          });
        }
        break;

      case 'achievements':
      case 'badges': {
        play('tab');
        const unlockedCount = progress.unlocked;
        const totalCount = progress.total;
        const percentage = progress.percentage;
        const progressBarFilled = Math.round((percentage / 100) * 16);
        const barStr = '█'.repeat(progressBarFilled) + '░'.repeat(16 - progressBarFilled);

        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'info',
          component: (
            <div className="space-y-2.5 my-2 text-xs font-mono">
              <div className="p-3.5 rounded-xl bg-black/60 border border-primary/30 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2 text-primary font-bold">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <span>GALERI PENCAPAIAN PORTOFOLIO</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {unlockedCount} / {totalCount} Lencana ({percentage}%)
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Status:</span>
                  <span className="text-primary font-bold">[{barStr}]</span>
                  <span className="text-yellow-400 font-bold">{percentage}%</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[11px]">
                  {BADGE_DEFINITIONS.map((badge) => {
                    const unlocked = isBadgeUnlocked(badge.id);
                    return (
                      <div
                        key={badge.id}
                        className={cn(
                          "px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2",
                          unlocked
                            ? "bg-primary/10 border-primary/40 text-emerald-300"
                            : "bg-white/5 border-white/10 text-slate-500"
                        )}
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <span>{unlocked ? '✓' : '🔒'}</span>
                          <span className={cn("font-semibold truncate", unlocked ? "text-slate-200" : "text-slate-500")}>
                            {badge.name[language]}
                          </span>
                        </div>
                        <span className="text-[9px] uppercase px-1 rounded-xs bg-black/40 text-slate-400 shrink-0">
                          {badge.category}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 flex items-center justify-between flex-wrap gap-2 border-t border-white/10">
                  <span className="text-[10px] text-slate-400 italic">
                    Ketik perintah atau mainkan mini-game terminal untuk membuka lencana rahasia!
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      play('modal');
                      setModalOpen(true);
                    }}
                    className="px-3 py-1 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-sans font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>Buka Galeri Visual Lengkap →</span>
                  </button>
                </div>
              </div>
            </div>
          ),
        });
        break;
      }

      case 'guestbook': {
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'info',
          component: (
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 space-y-2">
              <p className="text-primary font-bold text-xs">BUKU TAMU DIGITAL // LIVE GUESTBOOK</p>
              <p className="text-[11px] text-slate-300">
                Tinggalkan jejak, pesan, dan kesan kunjungan Anda di buku tamu publik kami.
              </p>
              <div className="pt-1">
                <a
                  href="/guestbook"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold font-sans transition-all"
                >
                  <span>Buka Halaman Buku Tamu (/guestbook) ↗</span>
                </a>
              </div>
            </div>
          ),
        });
        break;
      }

      case 'resume': {
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'info',
          component: (
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 space-y-2">
              <p className="text-primary font-bold text-xs">CURRICULUM VITAE & RESUME ATS</p>
              <p className="text-[11px] text-slate-300">
                Format resume web interaktif siap cetak standar Applicant Tracking System (ATS).
              </p>
              <div className="pt-1 flex items-center gap-2">
                <a
                  href="/resume"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold font-sans transition-all"
                >
                  <span>Buka Resume Interaktif (/resume) ↗</span>
                </a>
              </div>
            </div>
          ),
        });
        break;
      }

      // ==================== KUSTOMISASI TERMINAL ====================
      case 'color': {
        const targetColor = args[0]?.toLowerCase() as TerminalColor;
        if (targetColor && TERMINAL_THEMES[targetColor]) {
          setTerminalColor(targetColor);
          play('toggle');
          newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: `✓ Palet warna terminal diubah ke: ${TERMINAL_THEMES[targetColor].name}` });
        } else {
          const list = Object.keys(TERMINAL_THEMES).join(', ');
          newEntries.push({ id: `out-${Date.now()}`, type: 'info', text: `Palet aktif: ${terminalColor}. Pilihan: ${list}. Contoh: color cyberpunk` });
        }
        break;
      }

      case 'font': {
        const size = args[0]?.toLowerCase() as TerminalFontSize;
        if (size === 'sm' || size === 'md' || size === 'lg') {
          setFontSize(size);
          newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: `✓ Ukuran font terminal diubah ke '${size}'.` });
        } else {
          newEntries.push({ id: `out-${Date.now()}`, type: 'info', text: "Gunakan: font sm | font md | font lg" });
        }
        break;
      }

      case 'theme': {
        if (args.length === 0) {
          const list = themes.map((t) => `${t}${t === theme ? ' (aktif)' : ''}`).join(', ');
          newEntries.push({
            id: `out-${Date.now()}`,
            type: 'info',
            text: `Tema aktif: ${theme}. Tema tersedia: ${list}. Contoh penggunaan: theme liquid`,
          });
        } else {
          const targetTheme = args[0].toLowerCase() as Theme;
          if (themes.includes(targetTheme)) {
            setTheme(targetTheme, true);
            const targetCfg = THEME_CONFIGS[targetTheme];
            notifyDynamicIsland({
              title: targetCfg?.name[language] || targetCfg?.name.id || targetTheme,
              subtitle: targetCfg?.description[language] || targetCfg?.description.id || "Tema tampilan berhasil diganti",
              icon: "theme",
              emoji: targetCfg?.emoji,
              themeId: targetTheme,
              colors: targetCfg?.colors,
              duration: 3800,
            });
            newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: `✓ Tema berhasil diubah ke: ${targetTheme}` });
          } else {
            newEntries.push({ id: `out-${Date.now()}`, type: 'error', text: `Tema '${args[0]}' tidak ditemukan. Pilihan: ${themes.join(', ')}` });
          }
        }
        break;
      }

      case 'sound': {
        if (args[0] === 'on') {
          if (!soundEnabled) toggleSound();
          play('success');
          notifyDynamicIsland({
            title: "Audio FX: Aktif",
            subtitle: "Efek suara UI dinyalakan",
            icon: "sound-on",
          });
          newEntries.push({ id: `out-${Date.now()}`, type: 'success', text: '✓ Audio FX diaktifkan.' });
        } else if (args[0] === 'off') {
          if (soundEnabled) toggleSound();
          notifyDynamicIsland({
            title: "Audio FX: Mode Hening",
            subtitle: "Efek suara UI dimatikan",
            icon: "sound-off",
          });
          newEntries.push({ id: `out-${Date.now()}`, type: 'info', text: '✓ Audio FX dinonaktifkan.' });
        } else {
          toggleSound();
          newEntries.push({ id: `out-${Date.now()}`, type: 'info', text: `Audio FX sekarang: ${!soundEnabled ? 'Aktif' : 'Nonaktif'}.` });
        }
        break;
      }

      case 'scanlines':
      case 'crt':
        setScanlines((prev) => !prev);
        newEntries.push({ id: `out-${Date.now()}`, type: 'info', text: `✓ Efek visual retro CRT Scanlines ${!scanlines ? 'diaktifkan' : 'dinonaktifkan'}.` });
        break;

      case 'echo':
        newEntries.push({ id: `out-${Date.now()}`, type: 'output', text: fullArg });
        break;

      case 'history':
        newEntries.push({
          id: `out-${Date.now()}`,
          type: 'info',
          component: (
            <div className="space-y-1 text-xs">
              <p className="text-yellow-300 font-bold">Riwayat Perintah Sesi Ini:</p>
              <div className="space-y-0.5 text-slate-300 font-mono text-[11px]">
                {cmdHistory.map((item, idx) => (
                  <p key={idx}><span className="text-slate-500 w-6 inline-block">{idx + 1}</span> {item}</p>
                ))}
              </div>
            </div>
          ),
        });
        break;

      case 'clear':
      case 'cls':
        setHistory([]);
        return;

      case 'exit':
        setIsOpen(false);
        return;

      default:
        newEntries.push({
          id: `err-${Date.now()}`,
          type: 'error',
          text: `zsh: command not found: ${cmd}. Ketik 'help' untuk melihat daftar perintah.`,
        });
        break;
    }

    setHistory((prev) => [...prev, ...newEntries]);
  }, [play, guessGame, quizGame, soundEnabled, store, theme, setTheme, toggleSound, language, cmdHistory, scanlines, currentDir, virtualFs, terminalColor, unlockBadge, isBadgeUnlocked, progress, setModalOpen, themeStyle.promptSymbol]);

  // Global shortcut & custom event listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if (e.key === '`' && !isInput) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        setIsMinimized(false);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    const handleCustomOpen = (e?: Event) => {
      const customEvent = e as CustomEvent<{ command?: string }>;
      setIsOpen(true);
      setIsMinimized(false);
      if (customEvent?.detail?.command) {
        const cmdToRun = customEvent.detail.command.trim();
        setTimeout(() => {
          executeCommand(cmdToRun);
        }, 120);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-dev-terminal', handleCustomOpen);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-dev-terminal', handleCustomOpen);
    };
  }, [isOpen, executeCommand]);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 100);
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, isMinimized, history]);

  // Matrix Rain canvas timer
  useEffect(() => {
    if (!showMatrix) return;
    const timer = setTimeout(() => setShowMatrix(false), 7000);
    return () => clearTimeout(timer);
  }, [showMatrix]);

  // Confetti celebration timer
  useEffect(() => {
    if (!showConfetti) return;
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, [showConfetti]);

  // Ghost text suggestion (zsh-autosuggestions style)
  const ghostSuggestion = useMemo(() => {
    const trimmed = inputVal.toLowerCase().trim();
    if (!trimmed) return '';
    const match = COMMAND_LIST.find((c) => c.cmd.startsWith(trimmed) && c.cmd !== trimmed);
    return match ? match.cmd.slice(trimmed.length) : '';
  }, [inputVal]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeCommand(inputVal);
      setInputVal('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = historyIndex === -1 ? cmdHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInputVal(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= cmdHistory.length) {
        setHistoryIndex(-1);
        setInputVal('');
      } else {
        setHistoryIndex(nextIdx);
        setInputVal(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'Tab' || (e.key === 'ArrowRight' && inputRef.current?.selectionStart === inputVal.length)) {
      if (ghostSuggestion) {
        e.preventDefault();
        setInputVal(inputVal + ghostSuggestion);
        play('tab');
      }
    }
  };

  // Filtered chips based on category tab
  const filteredChips = useMemo(() => {
    if (activeChipCategory === 'all') {
      return ['neofetch', 'help', 'top', 'ls', 'projects', 'skills', 'stats', 'guess', 'quiz', 'coffee', 'color', 'sudo hire'];
    }
    return COMMAND_LIST.filter((c) => c.cat === activeChipCategory).map((c) => c.cmd);
  }, [activeChipCategory]);

  return (
    <>
      {/* Matrix Rain Canvas when 'matrix' command is fired */}
      {showMatrix && (
        <canvas
          ref={(c) => {
            if (!c) return;
            const ctx = c.getContext('2d');
            if (!ctx) return;
            c.width = window.innerWidth;
            c.height = window.innerHeight;
            const chars = '0123456789ABCDEFﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂ';
            const fontSizePx = 14;
            const cols = Math.floor(c.width / fontSizePx);
            const drops = Array(cols).fill(1);
            const draw = () => {
              ctx.fillStyle = 'rgba(0,0,0,0.06)';
              ctx.fillRect(0, 0, c.width, c.height);
              ctx.fillStyle = '#10b981';
              ctx.font = `${fontSizePx}px monospace`;
              for (let i = 0; i < drops.length; i++) {
                const text = chars[Math.floor(Math.random() * chars.length)];
                ctx.fillText(text, i * fontSizePx, drops[i] * fontSizePx);
                if (drops[i] * fontSizePx > c.height && Math.random() > 0.975) drops[i] = 0;
                drops[i]++;
              }
            };
            const id = setInterval(draw, 33);
            return () => clearInterval(id);
          }}
          className="fixed inset-0 z-[120] pointer-events-none"
        />
      )}

      {/* Confetti Celebration Canvas when 'confetti' or game is won */}
      {showConfetti && (
        <canvas
          ref={(c) => {
            if (!c) return;
            const ctx = c.getContext('2d');
            if (!ctx) return;
            c.width = window.innerWidth;
            c.height = window.innerHeight;
            const colors = ['#10b981', '#38bdf8', '#fbbf24', '#f43f5e', '#a855f7', '#ec4899'];
            const particles = Array.from({ length: 90 }, () => ({
              x: Math.random() * c.width,
              y: Math.random() * -c.height * 0.5,
              size: Math.random() * 8 + 4,
              speedY: Math.random() * 4 + 2,
              speedX: (Math.random() - 0.5) * 3,
              color: colors[Math.floor(Math.random() * colors.length)],
              rotation: Math.random() * 360,
              rotSpeed: (Math.random() - 0.5) * 6,
            }));
            const draw = () => {
              ctx.clearRect(0, 0, c.width, c.height);
              particles.forEach((p) => {
                p.y += p.speedY;
                p.x += p.speedX;
                p.rotation += p.rotSpeed;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
                ctx.restore();
              });
            };
            const id = setInterval(draw, 24);
            return () => clearInterval(id);
          }}
          className="fixed inset-0 z-[120] pointer-events-none"
        />
      )}

      {/* Minimized Floating Badge */}
      {isOpen && isMinimized && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => setIsMinimized(false)}
          className={cn(
            "fixed bottom-6 left-6 z-[95] flex items-center gap-2 px-3 py-1.5 rounded-xl",
            "bg-slate-950/95 border shadow-2xl backdrop-blur-md text-xs font-mono font-bold transition-all cursor-pointer",
            themeStyle.textColor,
            themeStyle.borderColor
          )}
        >
          <TerminalIcon className="h-4 w-4" />
          <span>nara@portfolio:{currentDir} (dev) $</span>
        </motion.button>
      )}

      {/* Main Terminal Window Modal */}
      <AnimatePresence>
        {isOpen && !isMinimized && (
          <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              style={{ backgroundColor: themeStyle.bgRgba }}
              className={cn(
                "relative flex flex-col rounded-2xl overflow-hidden backdrop-blur-2xl border",
                "shadow-[0_25px_80px_rgba(0,0,0,0.85),0_0_35px_rgba(16,185,129,0.12)]",
                themeStyle.borderColor,
                isFullscreen ? "w-full h-full rounded-none" : "w-full max-w-4xl h-[580px] max-h-[90vh]"
              )}
            >
              {/* Optional CRT Scanlines Layer */}
              {scanlines && (
                <div
                  className="pointer-events-none absolute inset-0 z-30 opacity-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.6)_50%)] bg-[length:100%_4px]"
                  aria-hidden="true"
                />
              )}

              {/* Terminal Window Header (macOS Traffic Lights + Title + Controls) */}
              <div className="flex items-center justify-between px-4 py-3 bg-[#111620]/90 border-b border-white/10 select-none shrink-0 z-10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors flex items-center justify-center group"
                    title="Close Terminal"
                  >
                    <X className="w-2 h-2 text-rose-950 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMinimized(true)}
                    className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors flex items-center justify-center group"
                    title="Minimize"
                  >
                    <Minus className="w-2 h-2 text-amber-950 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    className="w-3 h-3 rounded-full bg-emerald-500 hover:bg-emerald-600 transition-colors flex items-center justify-center group"
                    title="Toggle Fullscreen"
                  >
                    <Square className="w-1.5 h-1.5 text-emerald-950 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <TerminalIcon className={cn("h-3.5 w-3.5", themeStyle.promptSymbol)} />
                  <span className="font-semibold text-slate-200">nara@portfolio:{currentDir}</span>
                  <span className="text-purple-400 text-[11px] font-bold hidden sm:inline">
                    git:(<span className="text-emerald-400">main</span>)
                  </span>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2">
                  {/* Color Selector */}
                  <div className="hidden sm:flex items-center gap-1">
                    {(Object.keys(TERMINAL_THEMES) as TerminalColor[]).map((clr) => (
                      <button
                        key={clr}
                        type="button"
                        onClick={() => {
                          setTerminalColor(clr);
                          play('click');
                        }}
                        className={cn(
                          "w-2.5 h-2.5 rounded-full border transition-all",
                          clr === 'matrix' ? 'bg-emerald-500' :
                          clr === 'cyberpunk' ? 'bg-cyan-400' :
                          clr === 'dracula' ? 'bg-purple-400' :
                          clr === 'amber' ? 'bg-amber-500' :
                          clr === 'nord' ? 'bg-sky-400' : 'bg-yellow-600',
                          terminalColor === clr ? 'scale-125 ring-2 ring-white/50 border-white' : 'border-transparent opacity-60 hover:opacity-100'
                        )}
                        title={`Color: ${clr}`}
                      />
                    ))}
                  </div>

                  {/* CRT Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      setScanlines(!scanlines);
                      play('click');
                    }}
                    className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-mono border transition-colors flex items-center gap-1",
                      scanlines
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        : "bg-white/5 text-slate-400 border-white/10 hover:text-slate-200"
                    )}
                    title="Toggle CRT Scanline Effect"
                  >
                    <Tv className="h-3 w-3" />
                    <span className="hidden sm:inline">CRT</span>
                  </button>

                  <div className="text-[10px] font-mono text-slate-500 hidden md:block">
                    <kbd className="px-1 py-0.5 rounded bg-white/10 text-slate-300">`</kbd> or <kbd className="px-1 py-0.5 rounded bg-white/10 text-slate-300">esc</kbd>
                  </div>
                </div>
              </div>

              {/* Terminal Screen & History Content */}
              <div
                className={cn(
                  "flex-1 overflow-y-auto p-4 font-mono space-y-2 select-text no-scrollbar",
                  fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-sm sm:text-base' : 'text-xs sm:text-[13px]'
                )}
                onClick={() => inputRef.current?.focus()}
              >
                {history.map((h) => (
                  <div key={h.id}>
                    {h.type === 'input' ? (
                      <div className="flex items-center gap-2 text-slate-200">
                        <span className={cn("font-bold shrink-0", themeStyle.promptSymbol)}>➜</span>
                        <span className="text-cyan-400 font-semibold shrink-0">{currentDir}</span>
                        <span className="text-purple-400 text-[10px] font-bold shrink-0 hidden sm:inline">git:(main)</span>
                        <span className="text-slate-100 font-bold">{h.text}</span>
                      </div>
                    ) : h.type === 'error' ? (
                      <p className="text-rose-400 pl-4">{h.text}</p>
                    ) : h.type === 'success' ? (
                      <div className="text-emerald-400 pl-4">{h.component || h.text}</div>
                    ) : (
                      <div className="pl-4">{h.component || <p className="text-slate-300">{h.text}</p>}</div>
                    )}
                  </div>
                ))}

                {/* Prompt Line */}
                <div className="flex items-center gap-2 pt-2 relative">
                  <span className={cn("font-bold shrink-0", themeStyle.promptSymbol)}>➜</span>
                  <span className="text-cyan-400 font-semibold shrink-0">{currentDir}</span>
                  <span className="text-purple-400 text-[10px] font-bold shrink-0 hidden sm:inline">git:(main)</span>
                  <div className="relative flex-1 flex items-center">
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputVal}
                      onChange={(e) => {
                        setInputVal(e.target.value);
                        if (e.target.value.length > inputVal.length) play('click');
                      }}
                      onKeyDown={handleKeyDown}
                      className={cn(
                        "w-full bg-transparent font-mono outline-none border-none p-0 focus:ring-0 z-10",
                        themeStyle.textColor,
                        fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-sm sm:text-base' : 'text-xs sm:text-[13px]'
                      )}
                      placeholder={history.length <= 1 ? "Ketik 'help', 'neofetch', atau 'guess'..." : ""}
                      autoFocus
                      spellCheck={false}
                      autoComplete="off"
                    />
                    {ghostSuggestion && (
                      <span className={cn(
                        "absolute left-0 top-0 pointer-events-none font-mono z-0 select-none text-slate-600",
                        fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-sm sm:text-base' : 'text-xs sm:text-[13px]'
                      )}>
                        <span className="invisible">{inputVal}</span>
                        {ghostSuggestion}
                      </span>
                    )}
                  </div>
                  <CornerDownLeft className="h-3 w-3 text-slate-600 shrink-0 opacity-60" />
                </div>
                <div ref={terminalEndRef} />
              </div>

              {/* Categorized Quick Action Footer */}
              <div className="bg-[#111620]/80 border-t border-white/10 select-none shrink-0 z-10">
                {/* Category Selector Tabs */}
                <div className="flex items-center gap-2 px-4 pt-2 pb-1 overflow-x-auto no-scrollbar text-[10.5px] font-mono border-b border-white/5">
                  <span className="text-slate-500 font-bold shrink-0">KATEGORI:</span>
                  {[
                    { id: 'all', label: 'Sorotan' },
                    { id: 'file', label: 'Berkas (ls/cd/cat)' },
                    { id: 'portfolio', label: 'Portofolio' },
                    { id: 'sys', label: 'Sistem (top/ping)' },
                    { id: 'git', label: 'Git & Build' },
                    { id: 'fun', label: 'Game & Fun' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveChipCategory(tab.id as typeof activeChipCategory);
                        play('tab');
                      }}
                      className={cn(
                        "px-2 py-0.5 rounded transition-all shrink-0 font-semibold",
                        activeChipCategory === tab.id
                          ? "bg-white/15 text-white border border-white/20"
                          : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Quick Chips Row */}
                <div className="flex items-center gap-1.5 overflow-x-auto py-2 px-4 no-scrollbar">
                  {filteredChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        executeCommand(chip);
                        play('tab');
                      }}
                      className={cn(
                        "px-2.5 py-0.5 rounded-lg border text-[10px] sm:text-[11px] font-mono shrink-0 transition-all hover:scale-105 active:scale-95",
                        themeStyle.accentBadge
                      )}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
