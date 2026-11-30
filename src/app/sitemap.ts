import { MetadataRoute } from 'next';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import { OWNER_PHOTO } from '@/lib/seo';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.naraandratyaga.my.id';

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

  let dynamicRoutes: MetadataRoute.Sitemap = [];
  try {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    const db = getFirestore(app);
    const [blogsSnap, projectsSnap] = await Promise.all([
      getDocs(collection(db, 'blogs')),
      getDocs(collection(db, 'projects')),
    ]);

    const blogRoutes: MetadataRoute.Sitemap = blogsSnap.docs.map(doc => {
      const data = doc.data();
      const slug = data.slug || doc.id;
      return {
        url: `${BASE_URL}/blog/${slug}`,
        lastModified: data.updatedAt ? new Date(data.updatedAt) : (data.publishedAt ? new Date(data.publishedAt) : now),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      };
    });

    const projectRoutes: MetadataRoute.Sitemap = projectsSnap.docs.map(doc => {
      const data = doc.data();
      return {
        url: `${BASE_URL}/projects/${doc.id}`,
        lastModified: data.updatedAt ? new Date(data.updatedAt) : now,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      };
    });

    dynamicRoutes = [...blogRoutes, ...projectRoutes];
  } catch (e) {
    // Graceful fallback to static routes if database is unreachable during build
  }

  return [...staticRoutes, ...dynamicRoutes];
}