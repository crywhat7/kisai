import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Entregas, LdLista, Migas } from '@/lib/seo';
import { cruces } from '@/lib/tienda';
import { lps } from '@/lib/web';
import Rejilla from '../../../rejilla';
type P = { params: Promise<{ slug: string; cat: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => [];
const busca = async (p: P) => { const { slug, cat } = await p.params, v = await cruces(), x = v.find(y => y.p.slug === slug && y.c.id === cat); if (!x) notFound(); return { ...x, t: `${x.c.frase} de ${x.p.nombre}`, u: `/personajes/${slug}/${cat}`, otros: v.filter(y => y !== x && y.p.slug === slug) }; };
export async function generateMetadata(p: P): Promise<Metadata> { const { c, t, u } = await busca(p); return { title: `${t} en Honduras`, description: `${c.ts.length} opciones de ${t} desde ${lps(c.desde)}. Pide por WhatsApp, con entrega en Tegucigalpa y envíos a toda Honduras.`, alternates: { canonical: u }, openGraph: { title: `${t} en Honduras`, images: [c.ts[0].foto] } }; }
export default async function Cruce(pr: P) {
  const { p, c, t, u, otros } = await busca(pr);
  return <><section className="sec"><Migas v={[['Personajes', '/personajes'], [p.nombre, `/personajes/${p.slug}`], [c.nombre, u]]} /><h1>{t}</h1><p className="baj">{c.ts.length} opciones desde {lps(c.desde)}.</p><Rejilla ts={c.ts.map(x => ({ ...x, fr: [] }))} /></section><LdLista nombre={t} ts={c.ts} />
    <section className="sec"><h2>Sigue buscando</h2><div className="chips"><Link href={`/personajes/${p.slug}`}>Todo de {p.nombre}</Link><Link href={`/c/${c.id}`}>Todo en {c.nombre}</Link>{otros.map(o => <Link key={o.c.id} href={`/personajes/${p.slug}/${o.c.id}`}>{o.c.frase} de {p.nombre}</Link>)}</div></section><Entregas que={t} /></>;
}
