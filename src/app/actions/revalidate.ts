'use server';

import { revalidatePath } from 'next/cache';
import { isAdminToken } from '@/lib/require-admin';
import { homePathFor, READY_THEME_IDS } from '@/themes/registry';

/**
 * Revalidasi on-demand untuk rute portofolio.
 * Menghapus cache ISR seketika setelah terjadi pembaruan data di dashboard admin.
 *
 * @param path - Jalur halaman yang ingin direvalidasi (default: '/')
 * @param idToken - Firebase ID token admin yang sedang login (wajib)
 */
const ALLOWED_STATIC_PATHS = new Set([
  '/',
  'all',
  '/about',
  '/projects',
  '/certificates',
  '/experience',
  '/blog',
  '/contact',
  '/resume',
  '/api/public-data',
  '/api/cv',
]);

export async function revalidatePortfolio(path: string = '/', idToken?: string) {
  try {
    if (!(await isAdminToken(idToken))) {
      return { success: false, error: 'Unauthorized' };
    }

    const cleanPath = typeof path === 'string' ? path.trim() : '/';
    
    // SSDLC Security Check: Whitelist validated paths to prevent arbitrary cache purge abuse
    const isAllowed = 
      ALLOWED_STATIC_PATHS.has(cleanPath) || 
      /^\/blog\/[a-zA-Z0-9_-]+$/.test(cleanPath) ||
      /^\/projects\/[a-zA-Z0-9_-]+$/.test(cleanPath) ||
      /^\/certificates\/[a-zA-Z0-9_-]+$/.test(cleanPath);

    if (!isAllowed) {
      return { success: false, error: 'Unauthorized or invalid revalidation path' };
    }

    if (cleanPath === '/' || cleanPath === 'all') {
      // `/` shows the page of the visitor's theme, and each theme has its own.
      READY_THEME_IDS.forEach((theme) => revalidatePath(homePathFor(theme)));
      revalidatePath('/about');
      revalidatePath('/projects');
      revalidatePath('/certificates');
      revalidatePath('/experience');
      revalidatePath('/blog');
      revalidatePath('/contact');
      revalidatePath('/resume');
      revalidatePath('/api/public-data');
      revalidatePath('/api/cv');
      // Every project and certificate page, and the sitemap that lists them,
      // so an item saved in /admin is crawlable right away.
      revalidatePath('/projects/[slug]', 'page');
      revalidatePath('/certificates/[id]', 'page');
      revalidatePath('/sitemap.xml');
    } else {
      revalidatePath(cleanPath);
    }
    return { success: true };
  } catch (error) {
    console.error('[revalidatePortfolio] Failed to revalidate path:', path, error);
    return { success: false, error: 'Revalidation failed' };
  }
}
