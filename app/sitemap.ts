import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

/** The pages anyone can open without an account. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/studies', '/contact', '/signup', '/login'].map(path => ({ url: `${SITE_URL}${path}` }));
}
