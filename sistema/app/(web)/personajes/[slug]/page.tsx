import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { breve, Entregas, LdLista, Migas, lista } from '@/lib/seo';
import { dePersonaje, MINIMO, personajes } from '@/lib/tienda';
import { lps } from '@/lib/web';
import Rejilla from '../../rejilla';
type P = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => [];
const busca = async (p: P) => { const { slug } = await p.params, x = (await personajes()).find(y => y.slug === slug); if (!x) notFound(); const cs = await dePersonaje(x.nombre); return { x, cs, top: [...cs].sort((a, b) => b.ts.length - a.ts.length).slice(0, 4).map(c => breve(c.id)), desde: Math.min(...cs.map(c => c.desde)) }; };
export async function generateMetadata(p: P): Promise<Metadata> { const { x, top, desde, cs } = await busca(p), title = `${x.nombre} en Honduras: ${lista(top.slice(0, 2))}`; return { title, description: `${x.n} artículos de ${x.nombre} desde ${lps(desde)}: ${lista(top)}. Entrega en Tegucigalpa y envíos a toda Honduras.`, alternates: { canonical: `/personajes/${x.slug}` }, openGraph: { title, images: [cs[0].ts[0].foto] } }; }
export default async function Personaje(p: P) {
  const { x, cs, top, desde } = await busca(p), ts = cs.flatMap(c => c.ts), gr = cs.filter(c => c.ts.length >= MINIMO);
  return <><section className="sec"><Migas v={[['Personajes', '/personajes'], [x.nombre, `/personajes/${x.slug}`]]} /><h1>{x.nombre}</h1><p className="baj">{x.n === 1 ? '1 artículo' : `${x.n} artículos`} de {x.nombre} desde {lps(desde)}: {lista(top)}.</p><Rejilla ts={ts} filtro="Categoría" /></section><LdLista nombre={x.nombre} ts={ts} />
    {gr.length > 1 ? <section className="sec"><h2>{x.nombre} por categoría</h2><div className="chips">{gr.map(c => <Link key={c.id} href={`/personajes/${x.slug}/${c.id}`}>{c.frase} de {x.nombre}</Link>)}</div></section> : null}<Entregas que={x.nombre} /></>;
}
