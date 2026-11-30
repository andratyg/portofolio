"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ArrowLeft, Loader2, Lock, LogIn } from 'lucide-react';
import { field } from '@/components/site/page';
import { inkButton, useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';
import { useAuth, useUser } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const t = useT();

  const [lockoutTime, setLockoutTime] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    const savedLockout = localStorage.getItem('admin_lockout_until');
    const savedAttempts = localStorage.getItem('admin_login_attempts');
    if (savedLockout) {
      const lockoutEnd = parseInt(savedLockout, 10);
      if (Date.now() < lockoutEnd) {
        setLockoutTime(lockoutEnd);
      } else {
        localStorage.removeItem('admin_lockout_until');
        localStorage.removeItem('admin_login_attempts');
      }
    } else if (savedAttempts) {
      setAttempts(parseInt(savedAttempts, 10));
    }
  }, []);

  useEffect(() => {
    if (lockoutTime) {
      const interval = setInterval(() => {
        if (Date.now() >= lockoutTime) {
          setLockoutTime(null);
          setAttempts(0);
          localStorage.removeItem('admin_lockout_until');
          localStorage.removeItem('admin_login_attempts');
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [lockoutTime]);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/admin');
    }
  }, [user, isUserLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || lockoutTime || !auth) return;

    setIsLoggingIn(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Mark admin session in sessionStorage
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('is_admin', '1');
      }
      // Reset on success
      setAttempts(0);
      localStorage.removeItem('admin_login_attempts');
      localStorage.removeItem('admin_lockout_until');
      
      toast({
        title: "Selamat Datang Kembali",
        description: "Otentikasi administrator berhasil.",
      });
      router.push('/admin');
    } catch (error: any) {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      localStorage.setItem('admin_login_attempts', newAttempts.toString());
      
      if (newAttempts >= 5) {
        const lockUntil = Date.now() + 5 * 60 * 1000; // 5 minutes
        setLockoutTime(lockUntil);
        localStorage.setItem('admin_lockout_until', lockUntil.toString());
        toast({
          variant: "destructive",
          title: "Akses Terkunci Sementara",
          description: "Terlalu banyak percobaan gagal. Silakan coba lagi dalam 5 menit.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Akses Ditolak",
          description: `Email atau kata sandi tidak valid. Sisa percobaan: ${5 - newAttempts}`,
        });
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const minutesLeft = lockoutTime ? Math.max(1, Math.ceil((lockoutTime - Date.now()) / 60000)) : 0;

  return (
    <main id="main" className="canvas-dots flex min-h-screen flex-col items-center justify-center bg-brand px-4 py-16 text-white">
      <div className="w-full max-w-md">
        <Link href="/" className="group inline-flex min-h-[44px] items-center gap-2 font-code text-sm text-brand-soft hover:text-white">
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
          {t('Kembali ke situs', 'Back to the site')}
        </Link>

        <div className="ink-box mt-4 overflow-hidden bg-sheet text-ink">
          <div className="flex items-center gap-3 border-b-2 border-ink bg-ink px-5 py-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-pop text-ink" aria-hidden="true">
              <Lock className="h-4 w-4" />
            </span>
            <span className="font-code text-sm">admin · nara.fig</span>
          </div>

          <form onSubmit={handleLogin} className="p-6 sm:p-8">
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{t('Masuk admin', 'Admin sign in')}</h1>
            <p className="mt-1 text-ink-muted">{t('Untuk mengelola isi portofolio.', 'To manage the portfolio content.')}</p>

            <label htmlFor="admin-email" className="mt-6 block font-display text-sm font-extrabold">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
              className={cn(field, 'mt-1.5')}
            />

            <label htmlFor="admin-password" className="mt-4 block font-display text-sm font-extrabold">
              {t('Kata sandi', 'Password')}
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cn(field, 'mt-1.5')}
            />

            {lockoutTime && (
              <p role="alert" className="mt-4 rounded-md border-2 border-ink bg-pop px-3 py-2 text-sm font-semibold">
                {t(
                  `Terlalu banyak percobaan gagal. Coba lagi dalam ${minutesLeft} menit.`,
                  `Too many failed attempts. Try again in ${minutesLeft} min.`,
                )}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoggingIn || lockoutTime !== null}
              className={cn(inkButton.base, inkButton.brand, 'mt-6 w-full disabled:pointer-events-none disabled:opacity-60')}
            >
              {isLoggingIn ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <LogIn className="h-5 w-5" aria-hidden="true" />}
              {isLoggingIn ? t('Memeriksa...', 'Checking...') : t('Masuk', 'Sign in')}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
