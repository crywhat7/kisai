import type { MetadataRoute } from 'next';
import { base } from '@/lib/web';
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: '*', allow: '/', disallow: '/admin' }, sitemap: base() + '/sitemap.xml' }; }
