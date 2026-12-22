import type { MetadataRoute } from 'next';
import { COMUNIDADES } from '@/lib/comunidades';
import { cruces, personajes, tienda } from '@/lib/tienda';
import { base, rutaFoto } from '@/lib/web';
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ ps, categorias }, prs, cr] = await Promise.all([tienda(), personajes(), cruces()]), b = base();
  return [...['/', '/categorias', '/personajes', '/tegucigalpa', '/universidades', '/envios', ...COMUNIDADES.map(c => `/comunidad/${c.slug}`), ...categorias.map(c => `/c/${c.id}`), ...prs.map(p => `/personajes/${p.slug}`), ...cr.map(x => `/personajes/${x.p.slug}/${x.c.id}`)].map(u => ({ url: b + u })),
    // con fotos, para Google Imagenes
    ...ps.map(p => ({ url: b + p.url, images: [...new Set(p.disenos.length ? p.disenos.map(d => d.foto) : p.fotos)].slice(0, 200).map(f => b + rutaFoto(f)) }))];
}
