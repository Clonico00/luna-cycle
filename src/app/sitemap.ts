import type { MetadataRoute } from 'next';
import { APP_URL } from '@/lib/brand';

/** Only the public pages; everything else needs a session. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/auth/login', '/privacy'].map((path) => ({ url: `${APP_URL}${path}` }));
}
