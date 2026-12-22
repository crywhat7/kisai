import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deDiseno, deProd, personajes, tienda } from '@/lib/tienda';
import Rejilla from '../../rejilla';
type P = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => [];
const busca = async (p: P) => { const { slug } = await p.params, x = (await personajes()).find(y => y.slug === slug); if (!x) notFound(); return x; };
export async function generateMetadata(p: P): Promise<Metadata> { const x = await busca(p); return { title: x.nombre, description: `Todo lo de ${x.nombre} en Kisai: ${x.n} artículos con envío a toda Honduras.`, alternates: { canonical: `/personajes/${x.slug}` } }; }
export default async function Personaje(p: P) {
  const x = await busca(p), { ps, categorias } = await tienda();
  // aqui el filtro es por categoria, no por personaje
  const ts = categorias.flatMap(c => ps.filter(y => y.categoria === c.id).flatMap(y => (y.disenos.length ? y.disenos.filter(d => d.franquicia === x.nombre).map(d => deDiseno(y, d, true)) : y.franquicias.includes(x.nombre) ? [deProd(y)] : []).map(t => ({ ...t, fr: [c.nombre] }))));
  return <section className="sec"><p className="miga"><Link href="/personajes">Personajes</Link></p><h1>{x.nombre}</h1><p className="baj">{x.n === 1 ? '1 artículo' : `${x.n} artículos`}</p><Rejilla ts={ts} filtro="Categoría" /></section>;
}
