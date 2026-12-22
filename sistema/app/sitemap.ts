import type { MetadataRoute } from 'next';
import { personajes, tienda } from '@/lib/tienda';
import { base } from '@/lib/web';
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ ps, categorias }, prs] = await Promise.all([tienda(), personajes()]);
  return ['/', '/personajes', ...categorias.map(c => `/c/${c.id}`), ...prs.map(p => `/personajes/${p.slug}`), ...ps.map(p => p.url)].map(u => ({ url: base() + u }));
}
