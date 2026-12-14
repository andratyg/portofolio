import { MetadataRoute } from 'next';
import { fetchBlogs, fetchCertificates, fetchProjects } from '@/lib/server-firebase';
import { certificatePath, isHttpUrl } from '@/lib/certificate';
import { OWNER_PHOTO, SITE_URL } from '@/lib/seo';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL;

// Rebuilt at most once an hour, and right after every save in /admin
// (revalidatePortfolio), so new projects and certificates reach Google
// without waiting for a deploy.
export const revalidate = 3600;

// Next writes <image:loc> without escaping, so an "&" in an image URL would break the XML.
const xmlSafe = (url: string) =>
  url.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const imagesOf = (url?: string) => (isHttpUrl(url) ? [xmlSafe(url)] : undefined);

const dateOf = (value?: string) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
      // Image sitemap entry: tells Google the portrait belongs to this page.
      images: [OWNER_PHOTO.url],
    },
    {
      url: `${BASE_URL}/projects`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
      images: [OWNER_PHOTO.url],
    },
    {
      url: `${BASE_URL}/experience`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/certificates`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/resume`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/guestbook`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  // Each fetcher returns [] when Firestore is unreachable, so the static routes still ship.
  const [blogs, projects, certificates] = await Promise.all([fetchBlogs(), fetchProjects(), fetchCertificates()]);

  const blogRoutes: MetadataRoute.Sitemap = blogs.map((b) => ({
    url: `${BASE_URL}/blog/${b.slug || b.id}`,
    lastModified: dateOf(b.updatedAt) ?? dateOf(b.publishedAt) ?? now,
    changeFrequency: 'weekly',
    priority: 0.8,
    images: imagesOf(b.coverImage),
  }));

  const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${BASE_URL}/projects/${p.id}`,
    lastModified: dateOf(p.updatedAt) ?? now,
    changeFrequency: 'monthly',
    priority: 0.8,
    images: imagesOf(p.imageUrl),
  }));

  // Certificates carry no edit date, so lastmod is left out rather than faked.
  const certificateRoutes: MetadataRoute.Sitemap = certificates.map((c) => ({
    url: `${BASE_URL}${certificatePath(c)}`,
    changeFrequency: 'yearly',
    priority: 0.6,
    images: imagesOf(c.imageUrl),
  }));

  return [...staticRoutes, ...blogRoutes, ...projectRoutes, ...certificateRoutes];
}
